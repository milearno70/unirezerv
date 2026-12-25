using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Npgsql;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);
var connectionString = builder.Configuration.GetConnectionString("UniRezerv")
    ?? Environment.GetEnvironmentVariable("UNIREZERV_DB");
if (string.IsNullOrWhiteSpace(connectionString))
    throw new InvalidOperationException("Configure ConnectionStrings:UniRezerv or UNIREZERV_DB; no insecure default database credentials are provided.");
var jwtSecret = builder.Configuration["Jwt:Secret"] ?? Environment.GetEnvironmentVariable("JWT_SECRET");
if (string.IsNullOrWhiteSpace(jwtSecret) || Encoding.UTF8.GetByteCount(jwtSecret) < 32)
    throw new InvalidOperationException("JWT_SECRET must be configured and contain at least 32 UTF-8 bytes.");

builder.Services.AddDbContext<AppDb>(o => o.UseNpgsql(connectionString));
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(context =>
        RateLimitPartition.GetFixedWindowLimiter(context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            _ => new FixedWindowRateLimiterOptions { PermitLimit = 240, Window = TimeSpan.FromMinutes(1), QueueLimit = 0, AutoReplenishment = true }));
    options.AddPolicy("login", context =>
        RateLimitPartition.GetFixedWindowLimiter(context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            _ => new FixedWindowRateLimiterOptions { PermitLimit = 8, Window = TimeSpan.FromMinutes(1), QueueLimit = 0, AutoReplenishment = true }));
});
builder.Services.AddScoped<IPasswordHasher<AppUser>, PasswordHasher<AppUser>>();
var corsOrigins = Environment.GetEnvironmentVariable("CORS_ORIGINS") ?? builder.Configuration["Cors:Origins"] ?? "http://localhost:5173";
builder.Services.AddCors(o => o.AddDefaultPolicy(p => p
    .WithOrigins(corsOrigins.Split(',', StringSplitOptions.RemoveEmptyEntries))
    .AllowAnyHeader().AllowAnyMethod().AllowCredentials()));
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(o =>
{
    o.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true, ValidIssuer = builder.Configuration["Jwt:Issuer"] ?? "unirezerv",
        ValidateAudience = true, ValidAudience = builder.Configuration["Jwt:Audience"] ?? "unirezerv-client",
        ValidateIssuerSigningKey = true, IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret)),
        ValidateLifetime = true, ClockSkew = TimeSpan.FromSeconds(30)
    };
});
builder.Services.AddAuthorization(o =>
{
    o.AddPolicy("Admin", p => p.RequireRole(Roles.Admin));
    o.AddPolicy("Approver", p => p.RequireAssertion(ctx => ctx.User.HasClaim("permission", "*") || ctx.User.HasClaim("permission", "reservations.approve")));
    o.AddPolicy("Operations", p => p.RequireAssertion(ctx => ctx.User.HasClaim("permission", "*") || ctx.User.HasClaim("permission", "tasks.read.all") || ctx.User.HasClaim("permission", "tasks.manage")));
    o.AddPolicy("ReportReader", p => p.RequireAssertion(ctx => ctx.User.HasClaim("permission", "*") || ctx.User.HasClaim("permission", "reports.read") || ctx.User.HasClaim("permission", "reports.read.unit")));
});
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();
app.UseCors();
app.UseAuthentication();
app.UseAuthorization();
app.UseRateLimiter();
app.UseSwagger();
app.UseSwaggerUI();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDb>();
    await db.Database.EnsureCreatedAsync();
    await db.Database.ExecuteSqlRawAsync("""
        CREATE TABLE IF NOT EXISTS "RoleDefinitions" ("Key" text PRIMARY KEY, "Name" text NOT NULL, "Permissions" text[] NOT NULL DEFAULT ARRAY[]::text[]);
        CREATE TABLE IF NOT EXISTS "PriorityDefinitions" ("Code" text PRIMARY KEY, "Label" text NOT NULL, "Rank" integer NOT NULL);
        ALTER TABLE "WorkTasks" ADD COLUMN IF NOT EXISTS "Title" text NOT NULL DEFAULT '';
        ALTER TABLE "WorkTasks" ADD COLUMN IF NOT EXISTS "DueAt" timestamp with time zone NULL;
        ALTER TABLE "WorkTasks" ADD COLUMN IF NOT EXISTS "CompletedAt" timestamp with time zone NULL;
        ALTER TABLE "ChangeRequests" ADD COLUMN IF NOT EXISTS "OriginalEventName" text NOT NULL DEFAULT '';
        ALTER TABLE "ChangeRequests" ADD COLUMN IF NOT EXISTS "OriginalDate" timestamp with time zone NOT NULL DEFAULT now();
        ALTER TABLE "ChangeRequests" ADD COLUMN IF NOT EXISTS "OriginalStart" time without time zone NOT NULL DEFAULT time '00:00';
        ALTER TABLE "ChangeRequests" ADD COLUMN IF NOT EXISTS "OriginalEnd" time without time zone NOT NULL DEFAULT time '00:00';
        CREATE EXTENSION IF NOT EXISTS btree_gist;
        DO $constraint$ BEGIN
          IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'EX_Bookings_Hall_Date_Time_Approved') THEN
            ALTER TABLE "Bookings" ADD CONSTRAINT "EX_Bookings_Hall_Date_Time_Approved"
            EXCLUDE USING gist ("HallId" WITH =, tsrange((("Date" AT TIME ZONE 'UTC')::date + "StartTime"), (("Date" AT TIME ZONE 'UTC')::date + "EndTime"), '[)') WITH &&)
            WHERE ("Status" = 'Approved');
          END IF;
        END $constraint$;
        """);
    if (!await db.PriorityDefinitions.AnyAsync())
    {
        db.PriorityDefinitions.AddRange(new[] { new PriorityDefinition { Code = "P1", Label = "Rektorluq", Rank = 1 }, new PriorityDefinition { Code = "P2", Label = "Prorektorluqlar", Rank = 2 }, new PriorityDefinition { Code = "P3", Label = "Fakültə dekanlıqları", Rank = 3 }, new PriorityDefinition { Code = "P4", Label = "Kafedralar, şöbələr və başqa bölmələr", Rank = 4 }, new PriorityDefinition { Code = "P5", Label = "Tələbə təşkilatları və klublar", Rank = 5 } });
        await db.SaveChangesAsync();
    }
    if (!await db.RoleDefinitions.AnyAsync())
    {
        var defaults = new[] {
            new RoleDefinition { Key = Roles.Admin, Name = "Sistem administratoru", Permissions = ["*"] },
            new RoleDefinition { Key = Roles.Rector, Name = "Rektorluq", Permissions = ["calendar.read.all","reports.read","reservations.approve","tasks.read.all"] },
            new RoleDefinition { Key = Roles.ViceRector, Name = "Prorektorluq", Permissions = ["calendar.read.all","reports.read","reservations.approve","tasks.read.all"] },
            new RoleDefinition { Key = Roles.ViceRectorFacilities, Name = "Maliyyə və təsərrüfat işləri üzrə prorektor", Permissions = ["calendar.read.all","reports.read","reservations.approve","tasks.read.all","tasks.manage"] },
            new RoleDefinition { Key = Roles.Dean, Name = "Dekanlıq", Permissions = ["calendar.read.unit","reports.read.unit","reservations.approve","tasks.read.unit"] },
            new RoleDefinition { Key = Roles.DepartmentHead, Name = "Kafedra rəhbəri", Permissions = ["calendar.read.unit","reservations.approve"] },
            new RoleDefinition { Key = Roles.Department, Name = "Şöbə və kafedra", Permissions = ["calendar.read.unit"] },
            new RoleDefinition { Key = Roles.StudentOrg, Name = "Tələbə təşkilatı", Permissions = ["calendar.read.unit"] },
            new RoleDefinition { Key = Roles.Club, Name = "Klub", Permissions = ["calendar.read.unit"] },
            new RoleDefinition { Key = Roles.Coordinator, Name = "Tədbir koordinatoru", Permissions = ["calendar.read.all","tasks.read.all","tasks.manage"] },
            new RoleDefinition { Key = Roles.Sound, Name = "Səs sisteminə cavabdeh", Permissions = ["tasks.read.assigned","tasks.update.assigned"] },
            new RoleDefinition { Key = Roles.Media, Name = "Mediaya cavabdeh", Permissions = ["tasks.read.assigned","tasks.update.assigned"] },
            new RoleDefinition { Key = Roles.RoomSupervisor, Name = "Zal nəzarətçisi", Permissions = ["tasks.read.assigned","tasks.update.assigned"] },
            new RoleDefinition { Key = Roles.GeneralSupervisor, Name = "Ümumi nəzarətçi", Permissions = ["calendar.read.all","reports.read","tasks.read.all","tasks.manage"] },
            new RoleDefinition { Key = Roles.Facilities, Name = "Təsərrüfat və texniki xidmət", Permissions = ["tasks.read.assigned","tasks.update.assigned","reports.read.unit"] }
        };
        db.RoleDefinitions.AddRange(defaults); await db.SaveChangesAsync();
    }
    if (!await db.Halls.AnyAsync())
    {
        var names = new[] { "Rektorluq akt zalı", "Konfrans zalı", "Tempus", "Yeni korpus akt zalı", "IIF Abşeron zalı", "IIF akt zalı", "Texnopark iclas otağı", "Klub iclas otağı" };
        db.Halls.AddRange(names.Select((name, i) => new Hall
        {
            Name = name, SortOrder = i + 1, IsActive = true,
            AllowedRoles = i == 1 ? new[] { Roles.Rector, Roles.ViceRector, Roles.Dean, Roles.Department, Roles.DepartmentHead } :
                i == 7 ? new[] { Roles.StudentOrg, Roles.Club } : Array.Empty<string>(),
            AccessRule = i == 1 ? "Kafedralar və tələbə təşkilatları üçün bağlıdır; yalnız səlahiyyətli struktur vahidləri." :
                i == 7 ? "Yalnız tələbə təşkilatları və klublar." : "İstifadəçi icazəsi və P1-P5 prioritet qaydası ilə."
        }));
        var units = new[]
        {
            ("Rektorluq", "RECTORATE", (string?)null),
            ("Elm və innovasiyalar üzrə prorektorluq", "VICE_RECTORATE", "Rektorluq"),
            ("Tədris işləri üzrə prorektorluq", "VICE_RECTORATE", "Rektorluq"),
            ("Beynəlxalq əlaqələr üzrə prorektorluq", "VICE_RECTORATE", "Rektorluq"),
            ("Sosial məsələlər və ictimaiyyətlə əlaqələr", "DEPARTMENT", "Rektorluq"),
            ("Maliyyə və təsərrüfat işləri üzrə prorektorluq", "VICE_RECTORATE", "Rektorluq"),
            ("Mühasibatlıq", "DEPARTMENT", "Maliyyə və təsərrüfat işləri üzrə prorektorluq"),
            ("Satınalmaların təşkili və təchizat", "DEPARTMENT", "Maliyyə və təsərrüfat işləri üzrə prorektorluq"),
            ("Təsərrüfat", "DEPARTMENT", "Maliyyə və təsərrüfat işləri üzrə prorektorluq"),
            ("Mühəndislik fakültəsi", "FACULTY", null),
            ("İnformasiya və kompüter texnologiyaları fakültəsi", "FACULTY", null),
            ("İqtisadiyyat və idarəetmə fakültəsi", "FACULTY", null),
            ("Memarlıq və inşaat fakültəsi", "FACULTY", null),
            ("TEC", "STUDENT_ORG", null), ("TGT", "STUDENT_ORG", null), ("THİK", "STUDENT_ORG", null)
        };
        db.OrgUnits.AddRange(units.Select(x => new OrgUnit { Name = x.Item1, Type = x.Item2, ParentName = x.Item3, IsActive = true }));
        await db.SaveChangesAsync();
    }
    var adminEmail = Environment.GetEnvironmentVariable("BOOTSTRAP_ADMIN_EMAIL")?.Trim().ToLowerInvariant();
    var adminPassword = Environment.GetEnvironmentVariable("BOOTSTRAP_ADMIN_PASSWORD");
    if (!string.IsNullOrWhiteSpace(adminEmail) && !string.IsNullOrWhiteSpace(adminPassword) && !await db.Users.AnyAsync(x => x.Email == adminEmail))
    {
        var hasher = scope.ServiceProvider.GetRequiredService<IPasswordHasher<AppUser>>();
        var admin = new AppUser { UserName = adminEmail, Email = adminEmail, NormalizedEmail = adminEmail.ToUpperInvariant(), NormalizedUserName = adminEmail.ToUpperInvariant(), FullName = Environment.GetEnvironmentVariable("BOOTSTRAP_ADMIN_NAME") ?? "System Administrator", Role = Roles.Admin, Priority = null, EmailConfirmed = true };
        admin.PasswordHash = hasher.HashPassword(admin, adminPassword);
        db.Users.Add(admin);
        await db.SaveChangesAsync();
    }
}

app.MapGet("/health", async (AppDb db) =>
{
    try
    {
        if (!await db.Database.CanConnectAsync())
            return Results.Problem("Database connection is unavailable.", statusCode: StatusCodes.Status503ServiceUnavailable);
        return Results.Ok(new { status = "Healthy", service = "UniRezerv API", database = "Connected" });
    }
    catch
    {
        return Results.Problem("Database health check failed.", statusCode: StatusCodes.Status503ServiceUnavailable);
    }
});

app.MapPost("/api/auth/login", async (LoginDto dto, AppDb db, IPasswordHasher<AppUser> hasher) =>
{
    var user = await db.Users.Include(x => x.OrgUnit).SingleOrDefaultAsync(x => x.Email == dto.Email.Trim().ToLowerInvariant());
    if (user is null || !user.IsActive || string.IsNullOrWhiteSpace(user.PasswordHash) || (user.LockoutEnd.HasValue && user.LockoutEnd > DateTimeOffset.UtcNow)) return Results.Unauthorized();
    if (hasher.VerifyHashedPassword(user, user.PasswordHash, dto.Password) == PasswordVerificationResult.Failed)
    {
        user.AccessFailedCount++;
        if (user.AccessFailedCount >= 5) { user.LockoutEnabled = true; user.LockoutEnd = DateTimeOffset.UtcNow.AddMinutes(15); }
        await db.SaveChangesAsync();
        return Results.Unauthorized();
    }
    user.AccessFailedCount = 0; user.LockoutEnd = null;
    await db.SaveChangesAsync();
    var rolePermissions = await db.RoleDefinitions.Where(x => x.Key == user.Role).SelectMany(x => x.Permissions).ToListAsync();
    var claims = new[]
    {
        new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
        new Claim(ClaimTypes.Name, user.FullName),
        new Claim(ClaimTypes.Email, user.Email ?? ""),
        new Claim(ClaimTypes.Role, user.Role),
        new Claim("priority", user.Priority ?? ""),
        new Claim("orgUnitId", user.OrgUnitId?.ToString() ?? ""),
        new Claim("department", user.OrgUnit?.Name ?? "")
    }.Concat(rolePermissions.Select(permission => new Claim("permission", permission))).ToArray();
    var creds = new SigningCredentials(new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret)), SecurityAlgorithms.HmacSha256);
    var token = new JwtSecurityToken(builder.Configuration["Jwt:Issuer"] ?? "unirezerv", builder.Configuration["Jwt:Audience"] ?? "unirezerv-client", claims, expires: DateTime.UtcNow.AddHours(8), signingCredentials: creds);
    return Results.Ok(new { accessToken = new JwtSecurityTokenHandler().WriteToken(token), expiresAt = token.ValidTo, user = new { user.Id, user.FullName, user.Email, user.Role, user.Priority, department = user.OrgUnit?.Name, permissions = rolePermissions } });
}).RequireRateLimiting("login");

app.MapGet("/api/auth/session", (ClaimsPrincipal p) => Results.Ok(new
{
    user = new { id = (p.FindFirstValue(ClaimTypes.NameIdentifier) ?? p.FindFirstValue(JwtRegisteredClaimNames.Sub)), name = p.Identity?.Name, email = p.FindFirstValue(ClaimTypes.Email), role = p.FindFirstValue(ClaimTypes.Role), priority = p.FindFirstValue("priority"), department = p.FindFirstValue("department"), permissions = p.FindAll("permission").Select(x => x.Value).ToArray() }
})).RequireAuthorization();

app.MapGet("/api/org-units", async (AppDb db) => Results.Ok(await db.OrgUnits.Where(x => x.IsActive).OrderBy(x => x.Name).ToListAsync())).RequireAuthorization();
app.MapGet("/api/users", async (AppDb db) => Results.Ok(await db.Users.Select(x => new { x.Id, x.FullName, x.Email, x.Role, x.Priority, x.OrgUnitId, x.IsActive }).ToListAsync())).RequireAuthorization("Admin");
app.MapPost("/api/users", async (CreateUserDto dto, AppDb db, IPasswordHasher<AppUser> hasher, ClaimsPrincipal p) =>
{
    var email = dto.Email.Trim().ToLowerInvariant();
    if (string.IsNullOrWhiteSpace(dto.FullName) || string.IsNullOrWhiteSpace(dto.TemporaryPassword) || dto.TemporaryPassword.Length < 12) return Results.BadRequest(new { error = "invalid_user_input", message = "Temporary password must contain at least 12 characters." });
    if (dto.Priority is not null && !await db.PriorityDefinitions.AnyAsync(x => x.Code == dto.Priority)) return Results.BadRequest(new { error = "invalid_priority" });
    if (await db.Users.AnyAsync(x => x.Email == email)) return Results.Conflict(new { error = "email_exists" });
    if (dto.OrgUnitId.HasValue && !await db.OrgUnits.AnyAsync(x => x.Id == dto.OrgUnitId.Value && x.IsActive)) return Results.BadRequest(new { error = "invalid_org_unit" });
    var user = new AppUser { UserName = email, Email = email, NormalizedEmail = email.ToUpperInvariant(), NormalizedUserName = email.ToUpperInvariant(), FullName = dto.FullName.Trim(), Role = dto.Role, Priority = dto.Priority, OrgUnitId = dto.OrgUnitId, EmailConfirmed = true, IsActive = true };
    user.PasswordHash = hasher.HashPassword(user, dto.TemporaryPassword);
    db.Users.Add(user); await db.SaveChangesAsync();
    await Audit(db, p, "user.created", "User", user.Id.ToString(), new { user.Email, user.Role, user.Priority });
    return Results.Created("/api/users/" + user.Id, new { user.Id, user.FullName, user.Email, user.Role, user.Priority, user.OrgUnitId });
}).RequireAuthorization("Admin");

app.MapGet("/api/rooms", async (AppDb db) => Results.Ok(await db.Halls.OrderBy(x => x.SortOrder).ToListAsync())).RequireAuthorization();
app.MapPost("/api/rooms", async (HallDto dto, AppDb db, ClaimsPrincipal p) =>
{
    var hall = new Hall { Name = dto.Name.Trim(), SortOrder = dto.SortOrder, Capacity = dto.Capacity, Building = dto.Building, Floor = dto.Floor, Equipment = dto.Equipment, UsageRules = dto.UsageRules, AllowedRoles = dto.AllowedRoles, IsActive = dto.IsActive, IsUnderMaintenance = dto.IsUnderMaintenance, AccessRule = dto.AccessRule };
    db.Halls.Add(hall);
    await db.SaveChangesAsync();
    await Audit(db, p, "hall.created", "Hall", hall.Id.ToString(), new { hall.Name });
    return Results.Created($"/api/rooms/{hall.Id}", hall);
}).RequireAuthorization("Admin");

app.MapPut("/api/rooms/{id:guid}", async (Guid id, HallDto dto, AppDb db, ClaimsPrincipal p) =>
{
    var hall = await db.Halls.FindAsync(id);
    if (hall is null) return Results.NotFound();
    hall.Name = dto.Name.Trim(); hall.SortOrder = dto.SortOrder; hall.Capacity = dto.Capacity;
    hall.Building = dto.Building; hall.Floor = dto.Floor; hall.Equipment = dto.Equipment;
    hall.UsageRules = dto.UsageRules; hall.AllowedRoles = dto.AllowedRoles; hall.IsActive = dto.IsActive; hall.IsUnderMaintenance = dto.IsUnderMaintenance; hall.AccessRule = dto.AccessRule;
    await db.SaveChangesAsync();
    await Audit(db, p, "hall.updated", "Hall", id.ToString(), dto);
    return Results.Ok(hall);
}).RequireAuthorization("Admin");

app.MapGet("/api/reservations", async (AppDb db, ClaimsPrincipal p) =>
{
    var role = p.FindFirstValue(ClaimTypes.Role);
    var query = db.Bookings.Include(x => x.Hall).Include(x => x.OrgUnit).Include(x => x.CreatedBy).AsQueryable();
    if (!p.HasClaim("permission", "*") && !p.HasClaim("permission", "calendar.read.all"))
    {
        var actor = p.FindFirstValue(ClaimTypes.NameIdentifier) ?? p.FindFirstValue(JwtRegisteredClaimNames.Sub);
        var visibleUnits = await GetVisibleOrgUnitIds(db, p);
        query = query.Where(x => x.CreatedById.ToString() == actor || (x.OrgUnitId.HasValue && visibleUnits.Contains(x.OrgUnitId.Value)));
    }
    return Results.Ok(await query.OrderByDescending(x => x.CreatedAt).Select(x => new { id = x.Id.ToString(), applicant = x.CreatedBy!.FullName, department = x.OrgUnit == null ? "" : x.OrgUnit.Name, room = x.Hall!.Name, location = (x.Hall.Building ?? "") + (x.Hall.Floor == null ? "" : " · " + x.Hall.Floor), date = x.Date.ToString("yyyy-MM-dd"), time = x.StartTime.ToString("HH:mm") + " – " + x.EndTime.ToString("HH:mm"), priority = x.Priority, status = x.Status.ToString(), purpose = x.Purpose, notes = x.Notes, eventName = x.EventName, attendeeCount = x.AttendeeCount, needsSound = x.NeedsSound, needsMedia = x.NeedsMedia, hallId = x.HallId }).ToListAsync());
}).RequireAuthorization();

app.MapPost("/api/reservations", async (CreateBookingDto dto, AppDb db, ClaimsPrincipal p) =>
{
    if (!TimeOnly.TryParse(dto.StartTime, out var start) || !TimeOnly.TryParse(dto.EndTime, out var end) || end <= start)
        return Results.BadRequest(new { error = "invalid_time_range" });
    if (dto.Date.Date < BakuNow().Date) return Results.BadRequest(new { error = "past_date" });
    var hall = await db.Halls.FindAsync(dto.HallId);
    if (hall is null || !hall.IsActive || hall.IsUnderMaintenance) return Results.BadRequest(new { error = "hall_unavailable" });
    var role = p.FindFirstValue(ClaimTypes.Role) ?? "";
    if (hall.AllowedRoles.Length > 0 && !hall.AllowedRoles.Contains(role)) return Results.Forbid();
    var userId = Guid.Parse((p.FindFirstValue(ClaimTypes.NameIdentifier) ?? p.FindFirstValue(JwtRegisteredClaimNames.Sub))!);
    var orgIdText = p.FindFirstValue("orgUnitId");
    var orgId = Guid.TryParse(orgIdText, out var parsedOrg) ? parsedOrg : (Guid?)null;
    if (hall.Capacity is int cap && dto.AttendeeCount > cap) return Results.BadRequest(new { error = "capacity_exceeded", capacity = cap });
    var overlap = await db.Bookings.AnyAsync(x => x.HallId == dto.HallId && x.Date == DateTime.SpecifyKind(dto.Date.Date, DateTimeKind.Utc) &&
        x.Status == BookingStatus.Approved && x.StartTime < end && x.EndTime > start);
    if (overlap) return Results.Conflict(new { error = "approved_booking_conflict" });
    var priority = p.FindFirstValue("priority") ?? "P5";
    if (!await db.PriorityDefinitions.AnyAsync(x => x.Code == priority)) return Results.Forbid();
    var booking = new Booking
    {
        HallId = hall.Id, OrgUnitId = orgId, CreatedById = userId, EventName = dto.EventName.Trim(),
        Purpose = dto.Purpose.Trim(), Date = DateTime.SpecifyKind(dto.Date.Date, DateTimeKind.Utc), StartTime = start, EndTime = end,
        AttendeeCount = dto.AttendeeCount, NeedsSound = dto.NeedsSound, NeedsMedia = dto.NeedsMedia,
        Notes = dto.Notes?.Trim() ?? "", Priority = priority, Status = BookingStatus.Pending
    };
    db.Bookings.Add(booking);
    await db.SaveChangesAsync();
    var approvers = await db.Users.Where(u => u.IsActive && db.RoleDefinitions.Any(r => r.Key == u.Role && (r.Permissions.Contains("*") || r.Permissions.Contains("reservations.approve")))).ToListAsync();
    foreach (var approver in approvers) db.Notifications.Add(new Notification { UserId = approver.Id, Title = "Yeni zal sifarişi", Message = booking.EventName + " — " + hall.Name + ", " + booking.Date.ToString("yyyy-MM-dd"), CreatedAt = DateTime.UtcNow });
    await db.SaveChangesAsync();
    await Audit(db, p, "booking.submitted", "Booking", booking.Id.ToString(), new { booking.EventName, booking.Priority });
    return Results.Created($"/api/reservations/{booking.Id}", new { id = booking.Id.ToString(), applicant = p.Identity?.Name ?? "", department = (await db.OrgUnits.FindAsync(orgId))?.Name ?? "", room = hall.Name, location = (hall.Building ?? "") + (hall.Floor == null ? "" : " · " + hall.Floor), date = booking.Date.ToString("yyyy-MM-dd"), time = booking.StartTime.ToString("HH:mm") + " – " + booking.EndTime.ToString("HH:mm"), priority = booking.Priority, status = booking.Status.ToString(), purpose = booking.Purpose, notes = booking.Notes, eventName = booking.EventName, attendeeCount = booking.AttendeeCount, needsSound = booking.NeedsSound, needsMedia = booking.NeedsMedia, hallId = booking.HallId });
}).RequireAuthorization();

app.MapPost("/api/reservations/{id:guid}/decision", async (Guid id, DecisionDto dto, AppDb db, ClaimsPrincipal p) =>
{
    var booking = await db.Bookings.Include(x => x.Hall).FirstOrDefaultAsync(x => x.Id == id);
    if (booking is null) return Results.NotFound();
    if (booking.Status != BookingStatus.Pending) return Results.Conflict(new { error = "booking_not_pending" });
    if (!await CanDecideBooking(db, p, booking)) return Results.Forbid();
    if (dto.Decision == "approve")
    {
        var conflict = await db.Bookings.AnyAsync(x => x.Id != id && x.HallId == booking.HallId && x.Date == booking.Date && x.Status == BookingStatus.Approved && x.StartTime < booking.EndTime && x.EndTime > booking.StartTime);
        if (conflict) return Results.Conflict(new { error = "approved_booking_conflict" });
        booking.Status = BookingStatus.Approved;
    }
    else if (dto.Decision == "reject") booking.Status = BookingStatus.Rejected;
    else return Results.BadRequest(new { error = "invalid_decision" });
    booking.DecisionNote = dto.Reason?.Trim();
    booking.DecidedAt = DateTime.UtcNow;
    booking.DecidedById = Guid.Parse((p.FindFirstValue(ClaimTypes.NameIdentifier) ?? p.FindFirstValue(JwtRegisteredClaimNames.Sub))!);
    try { await db.SaveChangesAsync(); }
    catch (DbUpdateException ex) when (ex.InnerException is PostgresException pg && pg.SqlState == PostgresErrorCodes.ExclusionViolation) { return Results.Conflict(new { error = "approved_booking_conflict" }); }
    await Audit(db, p, dto.Decision == "approve" ? "booking.approved" : "booking.rejected", "Booking", id.ToString(), new { dto.Reason });
    db.Notifications.Add(new Notification { UserId = booking.CreatedById, Title = "Sifariş yeniləndi", Message = $"“{booking.EventName}” tədbiri: {booking.Status}.", CreatedAt = DateTime.UtcNow });
    if (booking.Status == BookingStatus.Approved)
    {
        var coordinator = await db.Users.Where(x => x.Role == Roles.Coordinator && x.IsActive).OrderBy(x => x.Id).FirstOrDefaultAsync();
        var supervisor = await db.Users.Where(x => x.Role == Roles.RoomSupervisor && x.IsActive).OrderBy(x => x.Id).FirstOrDefaultAsync();
        var general = await db.Users.Where(x => x.Role == Roles.GeneralSupervisor && x.IsActive).OrderBy(x => x.Id).FirstOrDefaultAsync();
        db.WorkTasks.Add(new WorkTask { BookingId = booking.Id, TaskType = "COORDINATION", AssigneeId = coordinator?.Id, Title = "Tədbir hazırlığını koordinasiya et" });
        db.WorkTasks.Add(new WorkTask { BookingId = booking.Id, TaskType = "ROOM_PREP", AssigneeId = supervisor?.Id, Title = "Zalı hazırla və tədbirdən sonra təhvil al" });
        db.WorkTasks.Add(new WorkTask { BookingId = booking.Id, TaskType = "GENERAL_CHECK", AssigneeId = general?.Id, Title = "Gündəlik hazırlığı və zal vəziyyətini yoxla" });
        if (booking.NeedsSound) { var sound = await db.Users.Where(x => x.Role == Roles.Sound && x.IsActive).FirstOrDefaultAsync(); db.WorkTasks.Add(new WorkTask { BookingId = booking.Id, TaskType = "SOUND", AssigneeId = sound?.Id, Title = "Səs avadanlığını hazırla və sına" }); }
        if (booking.NeedsMedia) { var media = await db.Users.Where(x => x.Role == Roles.Media && x.IsActive).FirstOrDefaultAsync(); db.WorkTasks.Add(new WorkTask { BookingId = booking.Id, TaskType = "MEDIA", AssigneeId = media?.Id, Title = "Fotoqraf/media iştirakını təşkil et" }); }
    }
    if (booking.Status == BookingStatus.Approved)
    {
        var assignedTasks = await db.WorkTasks.Where(x => x.BookingId == booking.Id && x.AssigneeId != null).ToListAsync();
        foreach (var task in assignedTasks) db.Notifications.Add(new Notification { UserId = task.AssigneeId!.Value, Title = "Yeni tədbir tapşırığı", Message = task.Title, CreatedAt = DateTime.UtcNow });
    }
    await db.SaveChangesAsync();
    return Results.Ok(booking);
}).RequireAuthorization("Approver");

app.MapPatch("/api/reservations/{id:guid}", async (Guid id, UpdateBookingDto dto, AppDb db, ClaimsPrincipal p) =>
{
    var booking = await db.Bookings.Include(x => x.Hall).FirstOrDefaultAsync(x => x.Id == id);
    if (booking is null) return Results.NotFound();
    var actor = Guid.Parse((p.FindFirstValue(ClaimTypes.NameIdentifier) ?? p.FindFirstValue(JwtRegisteredClaimNames.Sub))!);
    if (booking.CreatedById != actor && p.FindFirstValue(ClaimTypes.Role) != Roles.Admin) return Results.Forbid();
    if (!TimeOnly.TryParse(dto.StartTime, out var start) || !TimeOnly.TryParse(dto.EndTime, out var end) || end <= start) return Results.BadRequest(new { error = "invalid_time_range" });
    var startsAt = dto.Date.Date.Add(start.ToTimeSpan());
    if ((startsAt - BakuNow()).TotalHours < 24) return Results.BadRequest(new { error = "change_request_required" });
    if (booking.Hall?.Capacity is int cap && dto.AttendeeCount > cap) return Results.BadRequest(new { error = "capacity_exceeded", capacity = cap });
    var conflict = await db.Bookings.AnyAsync(x => x.Id != id && x.HallId == booking.HallId && x.Date == DateTime.SpecifyKind(dto.Date.Date, DateTimeKind.Utc) && x.Status == BookingStatus.Approved && x.StartTime < end && x.EndTime > start);
    if (conflict) return Results.Conflict(new { error = "approved_booking_conflict" });
    var old = new { booking.EventName, booking.Date, booking.StartTime, booking.EndTime, booking.AttendeeCount, booking.Purpose };
    booking.EventName = dto.EventName.Trim(); booking.Purpose = dto.Purpose.Trim(); booking.Date = DateTime.SpecifyKind(dto.Date.Date, DateTimeKind.Utc); booking.StartTime = start; booking.EndTime = end;
    booking.AttendeeCount = dto.AttendeeCount; booking.NeedsSound = dto.NeedsSound; booking.NeedsMedia = dto.NeedsMedia; booking.Notes = dto.Notes?.Trim() ?? "";
    try { await db.SaveChangesAsync(); }
    catch (DbUpdateException ex) when (ex.InnerException is PostgresException pg && pg.SqlState == PostgresErrorCodes.ExclusionViolation) { return Results.Conflict(new { error = "approved_booking_conflict" }); }
    await Audit(db, p, "booking.updated", "Booking", id.ToString(), new { old, dto });
    return Results.Ok(booking);
}).RequireAuthorization();
app.MapPost("/api/reservations/{id:guid}/cancel", async (Guid id, DecisionDto dto, AppDb db, ClaimsPrincipal p) =>
{
    var booking = await db.Bookings.FindAsync(id); if (booking is null) return Results.NotFound();
    var actor = Guid.Parse((p.FindFirstValue(ClaimTypes.NameIdentifier) ?? p.FindFirstValue(JwtRegisteredClaimNames.Sub))!);
    if (booking.CreatedById != actor && p.FindFirstValue(ClaimTypes.Role) != Roles.Admin) return Results.Forbid();
    if (booking.Status is BookingStatus.Cancelled or BookingStatus.Rejected) return Results.Conflict(new { error = "booking_already_closed" });
    booking.Status = BookingStatus.Cancelled; booking.DecisionNote = dto.Reason?.Trim();
    await db.SaveChangesAsync(); await Audit(db, p, "booking.cancelled", "Booking", id.ToString(), new { dto.Reason });
    return Results.Ok(booking);
}).RequireAuthorization();

app.MapPost("/api/reservations/{id:guid}/change-requests", async (Guid id, ChangeRequestDto dto, AppDb db, ClaimsPrincipal p) =>
{
    var booking = await db.Bookings.FindAsync(id);
    if (booking is null) return Results.NotFound();
    var actor = Guid.Parse((p.FindFirstValue(ClaimTypes.NameIdentifier) ?? p.FindFirstValue(JwtRegisteredClaimNames.Sub))!);
    if (booking.CreatedById != actor && p.FindFirstValue(ClaimTypes.Role) != Roles.Admin) return Results.Forbid();
    var hours = (booking.Date.Date.Add(booking.StartTime.ToTimeSpan()) - BakuNow()).TotalHours;
    if (hours >= 24) return Results.BadRequest(new { error = "use_direct_update_within_24h_rule" });
    var request = new BookingChangeRequest { BookingId = id, RequestedById = actor, Reason = dto.Reason.Trim(), OriginalEventName = booking.EventName, OriginalDate = booking.Date, OriginalStart = booking.StartTime, OriginalEnd = booking.EndTime, ProposedDate = dto.ProposedDate.HasValue ? DateTime.SpecifyKind(dto.ProposedDate.Value.Date, DateTimeKind.Utc) : null, ProposedStart = dto.ProposedStart is null ? null : TimeOnly.Parse(dto.ProposedStart), ProposedEnd = dto.ProposedEnd is null ? null : TimeOnly.Parse(dto.ProposedEnd), Status = "Pending", CreatedAt = DateTime.UtcNow };
    db.ChangeRequests.Add(request);
    await db.SaveChangesAsync();
    await Audit(db, p, "booking.change_requested", "Booking", id.ToString(), dto);
    return Results.Created($"/api/change-requests/{request.Id}", request);
}).RequireAuthorization();

app.MapGet("/api/change-requests", async (AppDb db, ClaimsPrincipal p) =>
{
    var query = db.ChangeRequests.Include(x => x.Booking).ThenInclude(x => x!.Hall).Include(x => x.RequestedBy).AsQueryable();
    if (!p.HasClaim("permission", "*") && !p.HasClaim("permission", "calendar.read.all"))
    {
        var actor = p.FindFirstValue(ClaimTypes.NameIdentifier) ?? p.FindFirstValue(JwtRegisteredClaimNames.Sub);
        var visibleUnits = await GetVisibleOrgUnitIds(db, p);
        query = query.Where(x => x.Booking!.CreatedById.ToString() == actor ||
            (x.Booking.OrgUnitId.HasValue && visibleUnits.Contains(x.Booking.OrgUnitId.Value)));
    }
    return Results.Ok(await query.OrderByDescending(x => x.CreatedAt)
        .Select(x => new { id = x.Id.ToString(), bookingId = x.BookingId.ToString(), requester = x.RequestedBy!.FullName, reason = x.Reason, status = x.Status, originalEventName = x.OriginalEventName, originalDate = x.OriginalDate.ToString("yyyy-MM-dd"), originalStart = x.OriginalStart.ToString("HH:mm"), originalEnd = x.OriginalEnd.ToString("HH:mm"), proposedDate = x.ProposedDate.HasValue ? x.ProposedDate.Value.ToString("yyyy-MM-dd") : null, proposedStart = x.ProposedStart.HasValue ? x.ProposedStart.Value.ToString("HH:mm") : null, proposedEnd = x.ProposedEnd.HasValue ? x.ProposedEnd.Value.ToString("HH:mm") : null, hall = x.Booking!.Hall!.Name, eventDate = x.Booking.Date.ToString("yyyy-MM-dd"), createdAt = x.CreatedAt, decisionNote = x.DecisionNote })
        .ToListAsync());
}).RequireAuthorization("Approver");

app.MapPost("/api/change-requests/{id:guid}/decision", async (Guid id, ChangeDecisionDto dto, AppDb db, ClaimsPrincipal p) =>
{
    var request = await db.ChangeRequests.FindAsync(id); if (request is null) return Results.NotFound();
    if (request.Status != "Pending") return Results.Conflict(new { error = "request_already_decided" });
    var booking = await db.Bookings.Include(x => x.Hall).FirstOrDefaultAsync(x => x.Id == request.BookingId); if (booking is null) return Results.NotFound();
    if (!await CanDecideBooking(db, p, booking)) return Results.Forbid();
    if (dto.Approve)
    {
        var date = request.ProposedDate ?? booking.Date; var start = request.ProposedStart ?? booking.StartTime; var end = request.ProposedEnd ?? booking.EndTime;
        if (end <= start) return Results.BadRequest(new { error = "invalid_time_range" });
        if (booking.Hall?.Capacity is int cap && booking.AttendeeCount > cap) return Results.BadRequest(new { error = "capacity_exceeded" });
        var conflict = await db.Bookings.AnyAsync(x => x.Id != booking.Id && x.HallId == booking.HallId && x.Date == date && x.Status == BookingStatus.Approved && x.StartTime < end && x.EndTime > start);
        if (conflict) return Results.Conflict(new { error = "approved_booking_conflict" });
        booking.Date = date; booking.StartTime = start; booking.EndTime = end;
    }
    request.Status = dto.Approve ? "Approved" : "Rejected"; request.DecisionNote = dto.Reason; request.DecidedAt = DateTime.UtcNow;
    try { await db.SaveChangesAsync(); }
    catch (DbUpdateException ex) when (ex.InnerException is PostgresException pg && pg.SqlState == PostgresErrorCodes.ExclusionViolation) { return Results.Conflict(new { error = "approved_booking_conflict" }); }
    await Audit(db, p, "booking.change_request_" + request.Status.ToLowerInvariant(), "BookingChangeRequest", id.ToString(), dto);
    db.Notifications.Add(new Notification { UserId = request.RequestedById, Title = "Dəyişiklik müraciəti", Message = "Müraciətiniz: " + request.Status, CreatedAt = DateTime.UtcNow }); await db.SaveChangesAsync();
    return Results.Ok(request);
}).RequireAuthorization("Approver");


app.MapGet("/api/reservation-log", async (AppDb db, ClaimsPrincipal p) =>
{
    var actor = (p.FindFirstValue(ClaimTypes.NameIdentifier) ?? p.FindFirstValue(JwtRegisteredClaimNames.Sub));
    var query = db.AuditEntries.Where(x => x.Entity == "Booking").AsQueryable();
    if (!p.HasClaim("permission", "*") && !p.HasClaim("permission", "calendar.read.all"))
    {
        var visibleUnits = await GetVisibleOrgUnitIds(db, p);
        var visibleBookingIds = db.Bookings.Where(x => x.CreatedById.ToString() == actor ||
            (x.OrgUnitId.HasValue && visibleUnits.Contains(x.OrgUnitId.Value))).Select(x => x.Id.ToString());
        query = query.Where(x => x.ActorId.ToString() == actor || visibleBookingIds.Contains(x.EntityId));
    }
    return Results.Ok(await query.OrderByDescending(x => x.CreatedAt).Take(1000)
        .Select(x => new { reservationId = x.EntityId, action = x.Action.EndsWith("submitted") ? "Submitted" : x.Action.EndsWith("approved") ? "Approved" : x.Action.EndsWith("rejected") ? "Rejected" : x.Action.EndsWith("cancelled") ? "Cancelled" : "Updated", by = x.ActorName, at = x.CreatedAt })
        .ToListAsync());
}).RequireAuthorization();

app.MapGet("/api/notifications", async (AppDb db, ClaimsPrincipal p) =>
{
    var id = Guid.Parse((p.FindFirstValue(ClaimTypes.NameIdentifier) ?? p.FindFirstValue(JwtRegisteredClaimNames.Sub))!);
    return Results.Ok(await db.Notifications.Where(x => x.UserId == id).OrderByDescending(x => x.CreatedAt).Take(100).ToListAsync());
}).RequireAuthorization();

app.MapGet("/api/audit", async (AppDb db) => Results.Ok(await db.AuditEntries.OrderByDescending(x => x.CreatedAt).Take(500).ToListAsync())).RequireAuthorization("Admin");
app.MapGet("/api/reports/overview", async (AppDb db, ClaimsPrincipal p) =>
{
    var query = db.Bookings.AsQueryable();
    if (!p.HasClaim("permission", "*") && !p.HasClaim("permission", "reports.read"))
    {
        var visibleUnits = await GetVisibleOrgUnitIds(db, p);
        query = query.Where(x => x.OrgUnitId.HasValue && visibleUnits.Contains(x.OrgUnitId.Value));
    }
    return Results.Ok(new
    {
        total = await query.CountAsync(),
        pending = await query.CountAsync(x => x.Status == BookingStatus.Pending),
        approved = await query.CountAsync(x => x.Status == BookingStatus.Approved),
        rejected = await query.CountAsync(x => x.Status == BookingStatus.Rejected),
        rooms = await db.Halls.CountAsync(),
        soundRequests = await query.CountAsync(x => x.NeedsSound),
        mediaRequests = await query.CountAsync(x => x.NeedsMedia)
    });
}).RequireAuthorization("ReportReader");


app.MapGet("/api/calendar", async (DateTime? from, DateTime? to, Guid? hallId, AppDb db, ClaimsPrincipal p) =>
{
    var role = p.FindFirstValue(ClaimTypes.Role) ?? "";
    var query = db.Bookings.Include(x => x.Hall).Include(x => x.OrgUnit).Include(x => x.CreatedBy).AsQueryable();
    if (from.HasValue) query = query.Where(x => x.Date >= DateTime.SpecifyKind(from.Value.Date, DateTimeKind.Utc));
    if (to.HasValue) query = query.Where(x => x.Date <= DateTime.SpecifyKind(to.Value.Date, DateTimeKind.Utc));
    if (hallId.HasValue) query = query.Where(x => x.HallId == hallId.Value);
    if (!p.HasClaim("permission", "*") && !p.HasClaim("permission", "calendar.read.all"))
    {
        var userId = (p.FindFirstValue(ClaimTypes.NameIdentifier) ?? p.FindFirstValue(JwtRegisteredClaimNames.Sub));
        var visibleUnits = await GetVisibleOrgUnitIds(db, p);
        query = query.Where(x => x.CreatedById.ToString() == userId || (x.OrgUnitId.HasValue && visibleUnits.Contains(x.OrgUnitId.Value)));
    }
    return Results.Ok(await query.OrderBy(x => x.Date).ThenBy(x => x.StartTime).Select(x => new { id = x.Id.ToString(), x.HallId, hall = x.Hall!.Name, applicant = x.CreatedBy!.FullName, department = x.OrgUnit == null ? "" : x.OrgUnit.Name, x.EventName, x.Purpose, date = x.Date.ToString("yyyy-MM-dd"), startTime = x.StartTime.ToString("HH:mm"), endTime = x.EndTime.ToString("HH:mm"), x.AttendeeCount, status = x.Status.ToString(), x.Priority, x.NeedsSound, x.NeedsMedia }).ToListAsync());
}).RequireAuthorization();


app.MapGet("/api/operations/assignees", async (AppDb db) =>
    Results.Ok(await db.Users.Where(x => x.IsActive && (x.Role == Roles.Coordinator || x.Role == Roles.Sound || x.Role == Roles.Media || x.Role == Roles.RoomSupervisor || x.Role == Roles.GeneralSupervisor || x.Role == Roles.Facilities))
        .OrderBy(x => x.FullName).Select(x => new { x.Id, name = x.FullName, x.Role }).ToListAsync()))
    .RequireAuthorization("Operations");

app.MapGet("/api/tasks", async (AppDb db, ClaimsPrincipal p, bool? mine) =>
{
    var userId = Guid.Parse((p.FindFirstValue(ClaimTypes.NameIdentifier) ?? p.FindFirstValue(JwtRegisteredClaimNames.Sub))!);
    var role = p.FindFirstValue(ClaimTypes.Role);
    var query = db.WorkTasks.Include(x => x.Booking).ThenInclude(x => x!.Hall).AsQueryable();
    var canReadAll = p.HasClaim("permission", "*") || p.HasClaim("permission", "tasks.read.all") || p.HasClaim("permission", "tasks.manage");
    if (mine == true || (!canReadAll && p.HasClaim("permission", "tasks.read.assigned"))) { if (!canReadAll && !p.HasClaim("permission", "tasks.read.assigned")) return Results.Forbid(); query = query.Where(x => x.AssigneeId == userId); }
    else if (!canReadAll) return Results.Forbid();
    return Results.Ok(await query.OrderBy(x => x.DueAt).ThenBy(x => x.CreatedAt).Select(x => new { x.Id, x.BookingId, title = x.Title, x.TaskType, x.AssigneeId, x.Status, x.Notes, x.DueAt, x.CompletedAt, booking = x.Booking == null ? null : new { x.Booking.EventName, hall = x.Booking.Hall!.Name, x.Booking.Date, start = x.Booking.StartTime.ToString("HH:mm"), end = x.Booking.EndTime.ToString("HH:mm"), x.Booking.NeedsSound, x.Booking.NeedsMedia } }).ToListAsync());
}).RequireAuthorization();

app.MapPost("/api/tasks", async (TaskCreateDto dto, AppDb db, ClaimsPrincipal p) =>
{
    if (!p.HasClaim("permission", "*") && !p.HasClaim("permission", "tasks.manage")) return Results.Forbid();
    if (!await db.Bookings.AnyAsync(x => x.Id == dto.BookingId)) return Results.NotFound(new { error = "booking_not_found" });
    if (dto.AssigneeId.HasValue && !await db.Users.AnyAsync(x => x.Id == dto.AssigneeId && x.IsActive)) return Results.BadRequest(new { error = "assignee_not_found" });
    var task = new WorkTask { BookingId = dto.BookingId, Title = dto.Title.Trim(), TaskType = dto.TaskType, AssigneeId = dto.AssigneeId, DueAt = dto.DueAt, Notes = dto.Notes };
    db.WorkTasks.Add(task); await db.SaveChangesAsync(); await Audit(db, p, "task.created", "WorkTask", task.Id.ToString(), dto);
    if (task.AssigneeId.HasValue) db.Notifications.Add(new Notification { UserId = task.AssigneeId.Value, Title = "Yeni tapşırıq", Message = task.Title, CreatedAt = DateTime.UtcNow });
    await db.SaveChangesAsync(); return Results.Created("/api/tasks/" + task.Id, task);
}).RequireAuthorization();

app.MapPatch("/api/tasks/{id:guid}", async (Guid id, TaskUpdateDto dto, AppDb db, ClaimsPrincipal p) =>
{
    var task = await db.WorkTasks.FindAsync(id); if (task is null) return Results.NotFound();
    var actor = Guid.Parse((p.FindFirstValue(ClaimTypes.NameIdentifier) ?? p.FindFirstValue(JwtRegisteredClaimNames.Sub))!);
    var role = p.FindFirstValue(ClaimTypes.Role);
    if (task.AssigneeId != actor && !p.HasClaim("permission", "*") && !p.HasClaim("permission", "tasks.manage")) return Results.Forbid();
    if (task.AssigneeId == actor && !p.HasClaim("permission", "*") && !p.HasClaim("permission", "tasks.update.assigned") && !p.HasClaim("permission", "tasks.manage")) return Results.Forbid();
    if (dto.Status is not ("Open" or "InProgress" or "Blocked" or "Completed" or "Cancelled")) return Results.BadRequest(new { error = "invalid_task_status" });
    task.Status = dto.Status; task.Notes = dto.Notes ?? task.Notes;
    task.CompletedAt = dto.Status == "Completed" ? DateTime.UtcNow : null;
    await db.SaveChangesAsync(); await Audit(db, p, "task.updated", "WorkTask", id.ToString(), dto);
    return Results.Ok(task);
}).RequireAuthorization();


app.MapGet("/api/priorities", async (AppDb db) => Results.Ok(await db.PriorityDefinitions.OrderBy(x => x.Rank).ToListAsync())).RequireAuthorization();
app.MapPut("/api/admin/priorities", async (PriorityUpdateDto[] values, AppDb db, ClaimsPrincipal p) =>
{
    if (values.Length == 0 || values.Any(x => string.IsNullOrWhiteSpace(x.Code) || string.IsNullOrWhiteSpace(x.Label) || x.Rank < 1) || values.Select(x => x.Code).Distinct().Count() != values.Length || values.Select(x => x.Rank).Distinct().Count() != values.Length)
        return Results.BadRequest(new { error = "invalid_priority_configuration" });
    foreach (var value in values)
    {
        var code = value.Code.Trim().ToUpperInvariant();
        var item = await db.PriorityDefinitions.FindAsync(code);
        if (item == null) db.PriorityDefinitions.Add(new PriorityDefinition { Code = code, Label = value.Label.Trim(), Rank = value.Rank });
        else { item.Label = value.Label.Trim(); item.Rank = value.Rank; }
    }
    await db.SaveChangesAsync(); await Audit(db, p, "priorities.updated", "PriorityDefinition", "all", values);
    return Results.Ok(await db.PriorityDefinitions.OrderBy(x => x.Rank).ToListAsync());
}).RequireAuthorization("Admin");

app.MapGet("/api/admin/roles", async (AppDb db) => Results.Ok(await db.RoleDefinitions.OrderBy(x => x.Name).ToListAsync())).RequireAuthorization("Admin");
app.MapPost("/api/admin/roles", async (RoleDefinitionDto dto, AppDb db, ClaimsPrincipal p) =>
{
    if (string.IsNullOrWhiteSpace(dto.Key) || string.IsNullOrWhiteSpace(dto.Name)) return Results.BadRequest();
    var key = dto.Key.Trim().ToLowerInvariant().Replace(" ", "_");
    if (await db.RoleDefinitions.AnyAsync(x => x.Key == key)) return Results.Conflict(new { error = "role_exists" });
    var role = new RoleDefinition { Key = key, Name = dto.Name.Trim(), Permissions = dto.Permissions.Distinct().ToArray() };
    db.RoleDefinitions.Add(role); await db.SaveChangesAsync(); await Audit(db, p, "role.created", "RoleDefinition", key, dto);
    return Results.Created("/api/admin/roles/" + key, role);
}).RequireAuthorization("Admin");
app.MapPut("/api/admin/roles/{key}", async (string key, RoleDefinitionDto dto, AppDb db, ClaimsPrincipal p) =>
{
    var role = await db.RoleDefinitions.FindAsync(key); if (role is null) return Results.NotFound();
    role.Name = dto.Name.Trim(); role.Permissions = dto.Permissions.Distinct().ToArray();
    await db.SaveChangesAsync(); await Audit(db, p, "role.updated", "RoleDefinition", key, dto);
    return Results.Ok(role);
}).RequireAuthorization("Admin");

app.MapGet("/api/admin/org-units", async (AppDb db) => Results.Ok(await db.OrgUnits.OrderBy(x => x.Name).ToListAsync())).RequireAuthorization("Admin");
app.MapPost("/api/admin/org-units", async (OrgUnitDto dto, AppDb db, ClaimsPrincipal p) =>
{
    if (string.IsNullOrWhiteSpace(dto.Name) || string.IsNullOrWhiteSpace(dto.Type)) return Results.BadRequest();
    var unit = new OrgUnit { Name = dto.Name.Trim(), Type = dto.Type.Trim(), ParentName = dto.ParentName, IsActive = true };
    db.OrgUnits.Add(unit); await db.SaveChangesAsync(); await Audit(db, p, "org_unit.created", "OrgUnit", unit.Id.ToString(), dto);
    return Results.Created("/api/org-units/" + unit.Id, unit);
}).RequireAuthorization("Admin");
app.MapPut("/api/admin/org-units/{id:guid}", async (Guid id, OrgUnitDto dto, AppDb db, ClaimsPrincipal p) =>
{
    var unit = await db.OrgUnits.FindAsync(id); if (unit is null) return Results.NotFound();
    unit.Name = dto.Name.Trim(); unit.Type = dto.Type.Trim(); unit.ParentName = dto.ParentName; unit.IsActive = dto.IsActive;
    await db.SaveChangesAsync(); await Audit(db, p, "org_unit.updated", "OrgUnit", id.ToString(), dto);
    return Results.Ok(unit);
}).RequireAuthorization("Admin");

app.MapPut("/api/admin/users/{id:guid}", async (Guid id, AdminUserUpdateDto dto, AppDb db, ClaimsPrincipal p) =>
{
    var user = await db.Users.FindAsync(id); if (user is null) return Results.NotFound();
    if (user.Id == Guid.Parse((p.FindFirstValue(ClaimTypes.NameIdentifier) ?? p.FindFirstValue(JwtRegisteredClaimNames.Sub))!) && !dto.IsActive) return Results.BadRequest(new { error = "cannot_deactivate_self" });
    if (!await db.RoleDefinitions.AnyAsync(x => x.Key == dto.Role)) return Results.BadRequest(new { error = "unknown_role" });
    if (dto.Priority is not null && !await db.PriorityDefinitions.AnyAsync(x => x.Code == dto.Priority)) return Results.BadRequest(new { error = "invalid_priority" });
    user.Role = dto.Role; user.Priority = dto.Priority; user.OrgUnitId = dto.OrgUnitId; user.IsActive = dto.IsActive;
    await db.SaveChangesAsync(); await Audit(db, p, "user.updated", "User", id.ToString(), dto);
    return Results.Ok(new { user.Id, user.FullName, user.Email, user.Role, user.Priority, user.OrgUnitId, user.IsActive });
}).RequireAuthorization("Admin");

app.MapGet("/api/reports/detailed", async (DateTime? from, DateTime? to, AppDb db, ClaimsPrincipal p) =>
{
    var query = db.Bookings.Include(x => x.Hall).Include(x => x.OrgUnit).AsQueryable();
    if (!p.HasClaim("permission", "*") && !p.HasClaim("permission", "reports.read"))
    {
        var visibleUnits = await GetVisibleOrgUnitIds(db, p);
        query = query.Where(x => x.OrgUnitId.HasValue && visibleUnits.Contains(x.OrgUnitId.Value));
    }
    if (from.HasValue) query = query.Where(x => x.Date >= from.Value.Date);
    if (to.HasValue) query = query.Where(x => x.Date <= to.Value.Date);
    var rows = await query.ToListAsync();
    return Results.Ok(new {
        total = rows.Count, approved = rows.Count(x => x.Status == BookingStatus.Approved),
        pending = rows.Count(x => x.Status == BookingStatus.Pending), rejected = rows.Count(x => x.Status == BookingStatus.Rejected),
        cancelled = rows.Count(x => x.Status == BookingStatus.Cancelled),
        soundRequests = rows.Count(x => x.NeedsSound), mediaRequests = rows.Count(x => x.NeedsMedia),
        byHall = rows.GroupBy(x => x.Hall?.Name ?? "Unknown").Select(g => new { hall = g.Key, count = g.Count(), approved = g.Count(x => x.Status == BookingStatus.Approved) }),
        byUnit = rows.GroupBy(x => x.OrgUnit?.Name ?? "Unassigned").Select(g => new { unit = g.Key, count = g.Count() }),
        byMonth = rows.GroupBy(x => x.Date.ToString("yyyy-MM")).OrderBy(g => g.Key).Select(g => new { month = g.Key, count = g.Count() })
    });
}).RequireAuthorization("ReportReader");

app.MapPost("/api/notifications/{id:guid}/read", async (Guid id, AppDb db, ClaimsPrincipal p) =>
{
    var userId = Guid.Parse((p.FindFirstValue(ClaimTypes.NameIdentifier) ?? p.FindFirstValue(JwtRegisteredClaimNames.Sub))!);
    var item = await db.Notifications.FirstOrDefaultAsync(x => x.Id == id && x.UserId == userId);
    if (item is null) return Results.NotFound();
    item.ReadAt = DateTime.UtcNow; await db.SaveChangesAsync(); return Results.Ok(item);
}).RequireAuthorization();

app.MapGet("/api/reports/daily-operations", async (DateTime? date, AppDb db, ClaimsPrincipal p) =>
{
    var day = DateTime.SpecifyKind((date ?? DateTime.UtcNow).Date, DateTimeKind.Utc);
    var bookingsQuery = db.Bookings.Include(x => x.Hall).Where(x => x.Date == day && x.Status == BookingStatus.Approved).AsQueryable();
    var tasksQuery = db.WorkTasks.Include(x => x.Assignee).Where(x => x.Booking != null && x.Booking.Date == day).AsQueryable();
    if (!p.HasClaim("permission", "*") && !p.HasClaim("permission", "reports.read"))
    {
        var visibleUnits = await GetVisibleOrgUnitIds(db, p);
        bookingsQuery = bookingsQuery.Where(x => x.OrgUnitId.HasValue && visibleUnits.Contains(x.OrgUnitId.Value));
        tasksQuery = tasksQuery.Where(x => x.Booking!.OrgUnitId.HasValue && visibleUnits.Contains(x.Booking.OrgUnitId.Value));
    }
    var bookings = await bookingsQuery.OrderBy(x => x.StartTime).ToListAsync();
    var tasks = await tasksQuery.OrderBy(x => x.DueAt).ToListAsync();
    return Results.Ok(new { date = day, bookings, tasks, incompleteTasks = tasks.Count(x => x.Status != "Completed") });
}).RequireAuthorization("ReportReader");

app.Run();

static DateTime BakuNow() => DateTime.UtcNow.AddHours(4);

static async Task<List<Guid>> GetVisibleOrgUnitIds(AppDb db, ClaimsPrincipal p)
{
    if (!Guid.TryParse(p.FindFirstValue("orgUnitId"), out var unitId)) return [];
    var unitName = await db.OrgUnits.Where(x => x.Id == unitId && x.IsActive)
        .Select(x => x.Name).SingleOrDefaultAsync();
    if (unitName == null) return [];
    return await db.OrgUnits.Where(x => x.Id == unitId || (x.ParentName == unitName && x.IsActive))
        .Select(x => x.Id).ToListAsync();
}

static async Task<bool> CanDecideBooking(AppDb db, ClaimsPrincipal p, Booking booking)
{
    if (p.HasClaim("permission", "*")) return true;
    var actorPriority = p.FindFirstValue("priority");
    var actorRank = actorPriority == null ? null : await db.PriorityDefinitions
        .Where(x => x.Code == actorPriority).Select(x => (int?)x.Rank).SingleOrDefaultAsync();
    var targetRank = await db.PriorityDefinitions
        .Where(x => x.Code == booking.Priority).Select(x => (int?)x.Rank).SingleOrDefaultAsync();
    if (!actorRank.HasValue || !targetRank.HasValue || actorRank.Value > targetRank.Value) return false;

    var actorUnitValue = p.FindFirstValue("orgUnitId");
    if (Guid.TryParse(actorUnitValue, out var actorUnitId))
    {
        if (!booking.OrgUnitId.HasValue) return false;
        if (booking.OrgUnitId.Value == actorUnitId) return true;
        var actorUnitName = await db.OrgUnits.Where(x => x.Id == actorUnitId)
            .Select(x => x.Name).SingleOrDefaultAsync();
        if (actorUnitName == null) return false;
        return await db.OrgUnits.AnyAsync(x => x.Id == booking.OrgUnitId.Value &&
            x.ParentName == actorUnitName && x.IsActive);
    }
    return true;
}

static async Task Audit(AppDb db, ClaimsPrincipal p, string action, string entity, string entityId, object? data)
{
    db.AuditEntries.Add(new AuditEntry
    {
        ActorId = Guid.TryParse((p.FindFirstValue(ClaimTypes.NameIdentifier) ?? p.FindFirstValue(JwtRegisteredClaimNames.Sub)), out var actor) ? actor : null,
        ActorName = p.Identity?.Name ?? "unknown", Action = action, Entity = entity, EntityId = entityId,
        Details = System.Text.Json.JsonSerializer.Serialize(data), CreatedAt = DateTime.UtcNow
    });
    await db.SaveChangesAsync();
}

static class Roles
{
    public const string Admin = "system_admin", Rector = "rector", ViceRector = "vice_rector", ViceRectorFacilities = "vice_rector_facilities", Dean = "dean";
    public const string DepartmentHead = "department_head", Department = "department", StudentOrg = "student_org", Club = "club";
    public const string Facilities = "facilities", Sound = "sound_operator", Media = "media_coordinator";
    public const string RoomSupervisor = "room_supervisor", GeneralSupervisor = "general_supervisor", Coordinator = "event_coordinator";
}
static class PriorityOrder { public static readonly Dictionary<string, int> Values = new() { ["P1"] = 1, ["P2"] = 2, ["P3"] = 3, ["P4"] = 4, ["P5"] = 5 }; }

class AppDb(DbContextOptions<AppDb> options) : DbContext(options)
{
    public DbSet<AppUser> Users => Set<AppUser>(); public DbSet<OrgUnit> OrgUnits => Set<OrgUnit>();
    public DbSet<Hall> Halls => Set<Hall>(); public DbSet<Booking> Bookings => Set<Booking>();
    public DbSet<BookingChangeRequest> ChangeRequests => Set<BookingChangeRequest>(); public DbSet<AuditEntry> AuditEntries => Set<AuditEntry>();
    public DbSet<Notification> Notifications => Set<Notification>(); public DbSet<WorkTask> WorkTasks => Set<WorkTask>(); public DbSet<RoleDefinition> RoleDefinitions => Set<RoleDefinition>(); public DbSet<PriorityDefinition> PriorityDefinitions => Set<PriorityDefinition>();
    protected override void OnModelCreating(ModelBuilder b)
    {
        b.Entity<AppUser>().HasIndex(x => x.Email).IsUnique();
        b.Entity<Booking>().HasIndex(x => new { x.HallId, x.Date, x.Status });
        b.Entity<Booking>().Property(x => x.Status).HasConversion<string>();
        b.Entity<Hall>().Property(x => x.AllowedRoles).HasColumnType("text[]");
        b.Entity<Hall>().Property(x => x.Equipment).HasColumnType("text[]");
        b.Entity<RoleDefinition>().HasKey(x => x.Key);
        b.Entity<PriorityDefinition>().HasKey(x => x.Code);
        b.Entity<RoleDefinition>().Property(x => x.Permissions).HasColumnType("text[]");
    }
}
class AppUser : IdentityUser<Guid> { public string FullName { get; set; } = ""; public string Role { get; set; } = Roles.Department; public string? Priority { get; set; } = "P4"; public Guid? OrgUnitId { get; set; } public OrgUnit? OrgUnit { get; set; } public bool IsActive { get; set; } = true; }
class OrgUnit { public Guid Id { get; set; } public string Name { get; set; } = ""; public string Type { get; set; } = ""; public string? ParentName { get; set; } public bool IsActive { get; set; } }
class Hall { public Guid Id { get; set; } public string Name { get; set; } = ""; public int SortOrder { get; set; } public int? Capacity { get; set; } public string? Building { get; set; } public string? Floor { get; set; } public string[] Equipment { get; set; } = []; public string? UsageRules { get; set; } public string[] AllowedRoles { get; set; } = []; public string? AccessRule { get; set; } public bool IsActive { get; set; } public bool IsUnderMaintenance { get; set; } }
enum BookingStatus { Pending, Approved, Rejected, Cancelled }
class Booking { public Guid Id { get; set; } public Guid HallId { get; set; } public Hall? Hall { get; set; } public Guid? OrgUnitId { get; set; } public OrgUnit? OrgUnit { get; set; } public Guid CreatedById { get; set; } public AppUser? CreatedBy { get; set; } public Guid? DecidedById { get; set; } public string EventName { get; set; } = ""; public string Purpose { get; set; } = ""; public DateTime Date { get; set; } public TimeOnly StartTime { get; set; } public TimeOnly EndTime { get; set; } public int AttendeeCount { get; set; } public bool NeedsSound { get; set; } public bool NeedsMedia { get; set; } public string Notes { get; set; } = ""; public string Priority { get; set; } = "P5"; public BookingStatus Status { get; set; } public string? DecisionNote { get; set; } public DateTime CreatedAt { get; set; } = DateTime.UtcNow; public DateTime? DecidedAt { get; set; } }
class BookingChangeRequest { public Guid Id { get; set; } public Guid BookingId { get; set; } public Booking? Booking { get; set; } public Guid RequestedById { get; set; } public AppUser? RequestedBy { get; set; } public string OriginalEventName { get; set; } = ""; public DateTime OriginalDate { get; set; } public TimeOnly OriginalStart { get; set; } public TimeOnly OriginalEnd { get; set; } public string Reason { get; set; } = ""; public DateTime? ProposedDate { get; set; } public TimeOnly? ProposedStart { get; set; } public TimeOnly? ProposedEnd { get; set; } public string Status { get; set; } = "Pending"; public string? DecisionNote { get; set; } public DateTime CreatedAt { get; set; } public DateTime? DecidedAt { get; set; } }
class AuditEntry { public Guid Id { get; set; } public Guid? ActorId { get; set; } public string ActorName { get; set; } = ""; public string Action { get; set; } = ""; public string Entity { get; set; } = ""; public string EntityId { get; set; } = ""; public string? Details { get; set; } public DateTime CreatedAt { get; set; } }
class Notification { public Guid Id { get; set; } public Guid UserId { get; set; } public string Title { get; set; } = ""; public string Message { get; set; } = ""; public DateTime CreatedAt { get; set; } public DateTime? ReadAt { get; set; } }
class WorkTask { public Guid Id { get; set; } public Guid BookingId { get; set; } public Booking? Booking { get; set; } public string Title { get; set; } = ""; public string TaskType { get; set; } = ""; public Guid? AssigneeId { get; set; } public AppUser? Assignee { get; set; } public string Status { get; set; } = "Open"; public string? Notes { get; set; } public DateTime? DueAt { get; set; } public DateTime? CompletedAt { get; set; } public DateTime CreatedAt { get; set; } = DateTime.UtcNow; }
class RoleDefinition { public string Key { get; set; } = ""; public string Name { get; set; } = ""; public string[] Permissions { get; set; } = []; }
class PriorityDefinition { public string Code { get; set; } = ""; public string Label { get; set; } = ""; public int Rank { get; set; } }
record TaskCreateDto(Guid BookingId, string Title, string TaskType, Guid? AssigneeId, DateTime? DueAt, string? Notes);
record TaskUpdateDto(string Status, string? Notes);
record RoleDefinitionDto(string Name, string[] Permissions, string? Key = null);
record OrgUnitDto(string Name, string Type, string? ParentName, bool IsActive = true);
record AdminUserUpdateDto(string Role, string? Priority, Guid? OrgUnitId, bool IsActive);
record PriorityUpdateDto(string Code, string Label, int Rank);
record LoginDto(string Email, string Password);
record HallDto(string Name, int SortOrder, int? Capacity, string? Building, string? Floor, string[] Equipment, string? UsageRules, string[] AllowedRoles, string? AccessRule, bool IsActive = true, bool IsUnderMaintenance = false);
record CreateBookingDto(Guid HallId, string EventName, string Purpose, DateTime Date, string StartTime, string EndTime, int AttendeeCount, bool NeedsSound, bool NeedsMedia, string? Notes);
record DecisionDto(string Decision, string? Reason);
record ChangeRequestDto(string Reason, DateTime? ProposedDate, string? ProposedStart, string? ProposedEnd);
record CreateUserDto(string FullName, string Email, string TemporaryPassword, string Role, string? Priority, Guid? OrgUnitId);
record UpdateBookingDto(string EventName, string Purpose, DateTime Date, string StartTime, string EndTime, int AttendeeCount, bool NeedsSound, bool NeedsMedia, string? Notes);
record ChangeDecisionDto(bool Approve, string? Reason);
