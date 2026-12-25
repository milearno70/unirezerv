using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);
var connectionString = builder.Configuration.GetConnectionString("UniRezerv")
    ?? Environment.GetEnvironmentVariable("UNIREZERV_DB")
    ?? "Host=localhost;Port=5432;Database=unirezerv;Username=postgres;Password=postgres";
var jwtSecret = builder.Configuration["Jwt:Secret"] ?? Environment.GetEnvironmentVariable("JWT_SECRET");
if (string.IsNullOrWhiteSpace(jwtSecret) || Encoding.UTF8.GetByteCount(jwtSecret) < 32)
    throw new InvalidOperationException("JWT_SECRET must be configured and contain at least 32 UTF-8 bytes.");

builder.Services.AddDbContext<AppDb>(o => o.UseNpgsql(connectionString));
builder.Services.AddScoped<IPasswordHasher<AppUser>, PasswordHasher<AppUser>>();
builder.Services.AddCors(o => o.AddDefaultPolicy(p => p
    .WithOrigins((builder.Configuration["Cors:Origins"] ?? "http://localhost:5173").Split(',', StringSplitOptions.RemoveEmptyEntries))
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
    o.AddPolicy("Approver", p => p.RequireRole(Roles.Admin, Roles.Rector, Roles.ViceRector, Roles.Dean, Roles.DepartmentHead));
    o.AddPolicy("Operations", p => p.RequireRole(Roles.Admin, Roles.Facilities, Roles.Sound, Roles.Media, Roles.RoomSupervisor, Roles.GeneralSupervisor, Roles.Coordinator));
});
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();
app.UseCors();
app.UseAuthentication();
app.UseAuthorization();
app.UseSwagger();
app.UseSwaggerUI();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDb>();
    await db.Database.EnsureCreatedAsync();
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

app.MapGet("/health", () => Results.Ok(new { status = "Healthy", service = "UniRezerv API" }));

app.MapPost("/api/auth/login", async (LoginDto dto, AppDb db, IPasswordHasher<AppUser> hasher) =>
{
    var user = await db.Users.Include(x => x.OrgUnit).SingleOrDefaultAsync(x => x.Email == dto.Email.ToLower());
    if (user is null || !user.IsActive || hasher.VerifyHashedPassword(user, user.PasswordHash, dto.Password) == PasswordVerificationResult.Failed)
        return Results.Unauthorized();
    var claims = new[]
    {
        new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
        new Claim(ClaimTypes.Name, user.FullName),
        new Claim(ClaimTypes.Email, user.Email),
        new Claim(ClaimTypes.Role, user.Role),
        new Claim("priority", user.Priority ?? ""),
        new Claim("orgUnitId", user.OrgUnitId?.ToString() ?? "")
    };
    var creds = new SigningCredentials(new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret)), SecurityAlgorithms.HmacSha256);
    var token = new JwtSecurityToken(builder.Configuration["Jwt:Issuer"] ?? "unirezerv", builder.Configuration["Jwt:Audience"] ?? "unirezerv-client", claims, expires: DateTime.UtcNow.AddHours(8), signingCredentials: creds);
    return Results.Ok(new { accessToken = new JwtSecurityTokenHandler().WriteToken(token), expiresAt = token.ValidTo, user = new { user.Id, user.FullName, user.Email, user.Role, user.Priority, department = user.OrgUnit?.Name } });
});

app.MapGet("/api/auth/session", (ClaimsPrincipal p) => Results.Ok(new
{
    user = new { id = p.FindFirstValue(JwtRegisteredClaimNames.Sub), name = p.Identity?.Name, email = p.FindFirstValue(ClaimTypes.Email), role = p.FindFirstValue(ClaimTypes.Role), priority = p.FindFirstValue("priority") }
})).RequireAuthorization();

app.MapGet("/api/org-units", async (AppDb db) => Results.Ok(await db.OrgUnits.Where(x => x.IsActive).OrderBy(x => x.Name).ToListAsync())).RequireAuthorization();
app.MapGet("/api/users", async (AppDb db) => Results.Ok(await db.Users.Select(x => new { x.Id, x.FullName, x.Email, x.Role, x.Priority, x.OrgUnitId, x.IsActive }).ToListAsync())).RequireAuthorization("Admin");
app.MapPost("/api/users", async (CreateUserDto dto, AppDb db, IPasswordHasher<AppUser> hasher, ClaimsPrincipal p) =>
{
    var email = dto.Email.Trim().ToLowerInvariant();
    if (string.IsNullOrWhiteSpace(dto.FullName) || string.IsNullOrWhiteSpace(dto.TemporaryPassword) || dto.TemporaryPassword.Length < 12) return Results.BadRequest(new { error = "invalid_user_input", message = "Temporary password must contain at least 12 characters." });
    if (dto.Priority is not null && !PriorityOrder.Values.ContainsKey(dto.Priority)) return Results.BadRequest(new { error = "invalid_priority" });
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
    var hall = new Hall { Name = dto.Name.Trim(), SortOrder = dto.SortOrder, Capacity = dto.Capacity, Building = dto.Building, Floor = dto.Floor, Equipment = dto.Equipment, UsageRules = dto.UsageRules, AllowedRoles = dto.AllowedRoles, IsActive = true, AccessRule = dto.AccessRule };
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
    hall.UsageRules = dto.UsageRules; hall.AllowedRoles = dto.AllowedRoles; hall.AccessRule = dto.AccessRule;
    await db.SaveChangesAsync();
    await Audit(db, p, "hall.updated", "Hall", id.ToString(), dto);
    return Results.Ok(hall);
}).RequireAuthorization("Admin");

app.MapGet("/api/reservations", async (AppDb db, ClaimsPrincipal p) =>
{
    var role = p.FindFirstValue(ClaimTypes.Role);
    var query = db.Bookings.Include(x => x.Hall).Include(x => x.OrgUnit).AsQueryable();
    if (role is not (Roles.Admin or Roles.Rector or Roles.ViceRector or Roles.GeneralSupervisor))
        query = query.Where(x => x.CreatedById.ToString() == p.FindFirstValue(JwtRegisteredClaimNames.Sub) || x.OrgUnitId.ToString() == p.FindFirstValue("orgUnitId"));
    return Results.Ok(await query.OrderByDescending(x => x.CreatedAt).ToListAsync());
}).RequireAuthorization();

app.MapPost("/api/reservations", async (CreateBookingDto dto, AppDb db, ClaimsPrincipal p) =>
{
    if (!TimeOnly.TryParse(dto.StartTime, out var start) || !TimeOnly.TryParse(dto.EndTime, out var end) || end <= start)
        return Results.BadRequest(new { error = "invalid_time_range" });
    if (dto.Date.Date < DateTime.UtcNow.Date) return Results.BadRequest(new { error = "past_date" });
    var hall = await db.Halls.FindAsync(dto.HallId);
    if (hall is null || !hall.IsActive) return Results.BadRequest(new { error = "hall_unavailable" });
    var role = p.FindFirstValue(ClaimTypes.Role) ?? "";
    if (hall.AllowedRoles.Length > 0 && !hall.AllowedRoles.Contains(role)) return Results.Forbid();
    var userId = Guid.Parse(p.FindFirstValue(JwtRegisteredClaimNames.Sub)!);
    var orgIdText = p.FindFirstValue("orgUnitId");
    var orgId = Guid.TryParse(orgIdText, out var parsedOrg) ? parsedOrg : (Guid?)null;
    if (hall.Capacity is int cap && dto.AttendeeCount > cap) return Results.BadRequest(new { error = "capacity_exceeded", capacity = cap });
    var overlap = await db.Bookings.AnyAsync(x => x.HallId == dto.HallId && x.Date == dto.Date.Date &&
        x.Status == BookingStatus.Approved && x.StartTime < end && x.EndTime > start);
    if (overlap) return Results.Conflict(new { error = "approved_booking_conflict" });
    var priority = p.FindFirstValue("priority") ?? "P5";
    if (!PriorityOrder.Values.ContainsKey(priority)) return Results.Forbid();
    var booking = new Booking
    {
        HallId = hall.Id, OrgUnitId = orgId, CreatedById = userId, EventName = dto.EventName.Trim(),
        Purpose = dto.Purpose.Trim(), Date = dto.Date.Date, StartTime = start, EndTime = end,
        AttendeeCount = dto.AttendeeCount, NeedsSound = dto.NeedsSound, NeedsMedia = dto.NeedsMedia,
        Notes = dto.Notes?.Trim() ?? "", Priority = priority, Status = BookingStatus.Pending
    };
    db.Bookings.Add(booking);
    await db.SaveChangesAsync();
    await Audit(db, p, "booking.submitted", "Booking", booking.Id.ToString(), new { booking.EventName, booking.Priority });
    return Results.Created($"/api/reservations/{booking.Id}", booking);
}).RequireAuthorization();

app.MapPost("/api/reservations/{id:guid}/decision", async (Guid id, DecisionDto dto, AppDb db, ClaimsPrincipal p) =>
{
    var booking = await db.Bookings.Include(x => x.Hall).FirstOrDefaultAsync(x => x.Id == id);
    if (booking is null) return Results.NotFound();
    if (booking.Status != BookingStatus.Pending) return Results.Conflict(new { error = "booking_not_pending" });
    if (dto.Decision == "approve")
    {
        var role = p.FindFirstValue(ClaimTypes.Role);
        var actorPriority = p.FindFirstValue("priority");
        if (role != Roles.Admin && (actorPriority is null || !PriorityOrder.Values.ContainsKey(actorPriority) || PriorityOrder.Values[actorPriority] > PriorityOrder.Values[booking.Priority]))
            return Results.Forbid();
        var conflict = await db.Bookings.AnyAsync(x => x.Id != id && x.HallId == booking.HallId && x.Date == booking.Date && x.Status == BookingStatus.Approved && x.StartTime < booking.EndTime && x.EndTime > booking.StartTime);
        if (conflict) return Results.Conflict(new { error = "approved_booking_conflict" });
        booking.Status = BookingStatus.Approved;
    }
    else if (dto.Decision == "reject") booking.Status = BookingStatus.Rejected;
    else return Results.BadRequest(new { error = "invalid_decision" });
    booking.DecisionNote = dto.Reason?.Trim();
    booking.DecidedAt = DateTime.UtcNow;
    booking.DecidedById = Guid.Parse(p.FindFirstValue(JwtRegisteredClaimNames.Sub)!);
    await db.SaveChangesAsync();
    await Audit(db, p, $"booking.{dto.Decision}d", "Booking", id.ToString(), new { dto.Reason });
    db.Notifications.Add(new Notification { UserId = booking.CreatedById, Title = "Sifariş yeniləndi", Message = $"“{booking.EventName}” tədbiri: {booking.Status}.", CreatedAt = DateTime.UtcNow });
    await db.SaveChangesAsync();
    return Results.Ok(booking);
}).RequireAuthorization("Approver");

app.MapPatch("/api/reservations/{id:guid}", async (Guid id, UpdateBookingDto dto, AppDb db, ClaimsPrincipal p) =>
{
    var booking = await db.Bookings.Include(x => x.Hall).FirstOrDefaultAsync(x => x.Id == id);
    if (booking is null) return Results.NotFound();
    var actor = Guid.Parse(p.FindFirstValue(JwtRegisteredClaimNames.Sub)!);
    if (booking.CreatedById != actor && p.FindFirstValue(ClaimTypes.Role) != Roles.Admin) return Results.Forbid();
    var startsAt = dto.Date.Date.Add(TimeOnly.Parse(dto.StartTime).ToTimeSpan());
    if ((startsAt - DateTime.UtcNow).TotalHours < 24) return Results.BadRequest(new { error = "change_request_required" });
    if (!TimeOnly.TryParse(dto.StartTime, out var start) || !TimeOnly.TryParse(dto.EndTime, out var end) || end <= start) return Results.BadRequest(new { error = "invalid_time_range" });
    if (booking.Hall?.Capacity is int cap && dto.AttendeeCount > cap) return Results.BadRequest(new { error = "capacity_exceeded", capacity = cap });
    var conflict = await db.Bookings.AnyAsync(x => x.Id != id && x.HallId == booking.HallId && x.Date == dto.Date.Date && x.Status == BookingStatus.Approved && x.StartTime < end && x.EndTime > start);
    if (conflict) return Results.Conflict(new { error = "approved_booking_conflict" });
    var old = new { booking.EventName, booking.Date, booking.StartTime, booking.EndTime, booking.AttendeeCount, booking.Purpose };
    booking.EventName = dto.EventName.Trim(); booking.Purpose = dto.Purpose.Trim(); booking.Date = dto.Date.Date; booking.StartTime = start; booking.EndTime = end;
    booking.AttendeeCount = dto.AttendeeCount; booking.NeedsSound = dto.NeedsSound; booking.NeedsMedia = dto.NeedsMedia; booking.Notes = dto.Notes?.Trim() ?? "";
    await db.SaveChangesAsync(); await Audit(db, p, "booking.updated", "Booking", id.ToString(), new { old, dto });
    return Results.Ok(booking);
}).RequireAuthorization();
app.MapPost("/api/reservations/{id:guid}/cancel", async (Guid id, DecisionDto dto, AppDb db, ClaimsPrincipal p) =>
{
    var booking = await db.Bookings.FindAsync(id); if (booking is null) return Results.NotFound();
    var actor = Guid.Parse(p.FindFirstValue(JwtRegisteredClaimNames.Sub)!);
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
    var actor = Guid.Parse(p.FindFirstValue(JwtRegisteredClaimNames.Sub)!);
    if (booking.CreatedById != actor && p.FindFirstValue(ClaimTypes.Role) != Roles.Admin) return Results.Forbid();
    var hours = (booking.Date.Date.Add(booking.StartTime.ToTimeSpan()) - DateTime.UtcNow).TotalHours;
    if (hours >= 24) return Results.BadRequest(new { error = "use_direct_update_within_24h_rule" });
    var request = new BookingChangeRequest { BookingId = id, RequestedById = actor, Reason = dto.Reason.Trim(), ProposedDate = dto.ProposedDate?.Date, ProposedStart = dto.ProposedStart is null ? null : TimeOnly.Parse(dto.ProposedStart), ProposedEnd = dto.ProposedEnd is null ? null : TimeOnly.Parse(dto.ProposedEnd), Status = "Pending", CreatedAt = DateTime.UtcNow };
    db.ChangeRequests.Add(request);
    await db.SaveChangesAsync();
    await Audit(db, p, "booking.change_requested", "Booking", id.ToString(), dto);
    return Results.Created($"/api/change-requests/{request.Id}", request);
}).RequireAuthorization();

app.MapPost("/api/change-requests/{id:guid}/decision", async (Guid id, ChangeDecisionDto dto, AppDb db, ClaimsPrincipal p) =>
{
    var request = await db.ChangeRequests.FindAsync(id); if (request is null) return Results.NotFound();
    if (request.Status != "Pending") return Results.Conflict(new { error = "request_already_decided" });
    var booking = await db.Bookings.Include(x => x.Hall).FirstOrDefaultAsync(x => x.Id == request.BookingId); if (booking is null) return Results.NotFound();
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
    await db.SaveChangesAsync(); await Audit(db, p, "booking.change_request_" + request.Status.ToLowerInvariant(), "BookingChangeRequest", id.ToString(), dto);
    db.Notifications.Add(new Notification { UserId = request.RequestedById, Title = "Dəyişiklik müraciəti", Message = "Müraciətiniz: " + request.Status, CreatedAt = DateTime.UtcNow }); await db.SaveChangesAsync();
    return Results.Ok(request);
}).RequireAuthorization("Approver");

app.MapGet("/api/notifications", async (AppDb db, ClaimsPrincipal p) =>
{
    var id = Guid.Parse(p.FindFirstValue(JwtRegisteredClaimNames.Sub)!);
    return Results.Ok(await db.Notifications.Where(x => x.UserId == id).OrderByDescending(x => x.CreatedAt).Take(100).ToListAsync());
}).RequireAuthorization();

app.MapGet("/api/audit", async (AppDb db) => Results.Ok(await db.AuditEntries.OrderByDescending(x => x.CreatedAt).Take(500).ToListAsync())).RequireAuthorization("Admin");
app.MapGet("/api/reports/overview", async (AppDb db) => Results.Ok(new
{
    total = await db.Bookings.CountAsync(),
    pending = await db.Bookings.CountAsync(x => x.Status == BookingStatus.Pending),
    approved = await db.Bookings.CountAsync(x => x.Status == BookingStatus.Approved),
    rejected = await db.Bookings.CountAsync(x => x.Status == BookingStatus.Rejected),
    rooms = await db.Halls.CountAsync(),
    soundRequests = await db.Bookings.CountAsync(x => x.NeedsSound),
    mediaRequests = await db.Bookings.CountAsync(x => x.NeedsMedia)
})).RequireAuthorization("Approver");

app.Run();

static async Task Audit(AppDb db, ClaimsPrincipal p, string action, string entity, string entityId, object? data)
{
    db.AuditEntries.Add(new AuditEntry
    {
        ActorId = Guid.TryParse(p.FindFirstValue(JwtRegisteredClaimNames.Sub), out var actor) ? actor : null,
        ActorName = p.Identity?.Name ?? "unknown", Action = action, Entity = entity, EntityId = entityId,
        Details = System.Text.Json.JsonSerializer.Serialize(data), CreatedAt = DateTime.UtcNow
    });
    await db.SaveChangesAsync();
}

static class Roles
{
    public const string Admin = "system_admin", Rector = "rector", ViceRector = "vice_rector", Dean = "dean";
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
    public DbSet<Notification> Notifications => Set<Notification>(); public DbSet<WorkTask> WorkTasks => Set<WorkTask>();
    protected override void OnModelCreating(ModelBuilder b)
    {
        b.Entity<AppUser>().HasIndex(x => x.Email).IsUnique();
        b.Entity<Booking>().HasIndex(x => new { x.HallId, x.Date, x.Status });
        b.Entity<Booking>().Property(x => x.Status).HasConversion<string>();
        b.Entity<Hall>().Property(x => x.AllowedRoles).HasColumnType("text[]");
        b.Entity<Hall>().Property(x => x.Equipment).HasColumnType("text[]");
    }
}
class AppUser : IdentityUser<Guid> { public string FullName { get; set; } = ""; public string Role { get; set; } = Roles.Department; public string? Priority { get; set; } = "P4"; public Guid? OrgUnitId { get; set; } public OrgUnit? OrgUnit { get; set; } public bool IsActive { get; set; } = true; }
class OrgUnit { public Guid Id { get; set; } public string Name { get; set; } = ""; public string Type { get; set; } = ""; public string? ParentName { get; set; } public bool IsActive { get; set; } }
class Hall { public Guid Id { get; set; } public string Name { get; set; } = ""; public int SortOrder { get; set; } public int? Capacity { get; set; } public string? Building { get; set; } public string? Floor { get; set; } public string[] Equipment { get; set; } = []; public string? UsageRules { get; set; } public string[] AllowedRoles { get; set; } = []; public string? AccessRule { get; set; } public bool IsActive { get; set; } public bool IsUnderMaintenance { get; set; } }
enum BookingStatus { Pending, Approved, Rejected, Cancelled }
class Booking { public Guid Id { get; set; } public Guid HallId { get; set; } public Hall? Hall { get; set; } public Guid? OrgUnitId { get; set; } public OrgUnit? OrgUnit { get; set; } public Guid CreatedById { get; set; } public Guid? DecidedById { get; set; } public string EventName { get; set; } = ""; public string Purpose { get; set; } = ""; public DateTime Date { get; set; } public TimeOnly StartTime { get; set; } public TimeOnly EndTime { get; set; } public int AttendeeCount { get; set; } public bool NeedsSound { get; set; } public bool NeedsMedia { get; set; } public string Notes { get; set; } = ""; public string Priority { get; set; } = "P5"; public BookingStatus Status { get; set; } public string? DecisionNote { get; set; } public DateTime CreatedAt { get; set; } = DateTime.UtcNow; public DateTime? DecidedAt { get; set; } }
class BookingChangeRequest { public Guid Id { get; set; } public Guid BookingId { get; set; } public Guid RequestedById { get; set; } public string Reason { get; set; } = ""; public DateTime? ProposedDate { get; set; } public TimeOnly? ProposedStart { get; set; } public TimeOnly? ProposedEnd { get; set; } public string Status { get; set; } = "Pending"; public string? DecisionNote { get; set; } public DateTime CreatedAt { get; set; } public DateTime? DecidedAt { get; set; } }
class AuditEntry { public Guid Id { get; set; } public Guid? ActorId { get; set; } public string ActorName { get; set; } = ""; public string Action { get; set; } = ""; public string Entity { get; set; } = ""; public string EntityId { get; set; } = ""; public string? Details { get; set; } public DateTime CreatedAt { get; set; } }
class Notification { public Guid Id { get; set; } public Guid UserId { get; set; } public string Title { get; set; } = ""; public string Message { get; set; } = ""; public DateTime CreatedAt { get; set; } public DateTime? ReadAt { get; set; } }
class WorkTask { public Guid Id { get; set; } public Guid BookingId { get; set; } public string TaskType { get; set; } = ""; public Guid? AssigneeId { get; set; } public string Status { get; set; } = "Open"; public string? Notes { get; set; } public DateTime CreatedAt { get; set; } = DateTime.UtcNow; }
record LoginDto(string Email, string Password);
record HallDto(string Name, int SortOrder, int? Capacity, string? Building, string? Floor, string[] Equipment, string? UsageRules, string[] AllowedRoles, string? AccessRule);
record CreateBookingDto(Guid HallId, string EventName, string Purpose, DateTime Date, string StartTime, string EndTime, int AttendeeCount, bool NeedsSound, bool NeedsMedia, string? Notes);
record DecisionDto(string Decision, string? Reason);
record ChangeRequestDto(string Reason, DateTime? ProposedDate, string? ProposedStart, string? ProposedEnd);\nrecord CreateUserDto(string FullName, string Email, string TemporaryPassword, string Role, string? Priority, Guid? OrgUnitId);\nrecord UpdateBookingDto(string EventName, string Purpose, DateTime Date, string StartTime, string EndTime, int AttendeeCount, bool NeedsSound, bool NeedsMedia, string? Notes);\nrecord ChangeDecisionDto(bool Approve, string? Reason);
