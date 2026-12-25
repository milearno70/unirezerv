FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY ["UniRezerv.Api.csproj", "./"]
RUN dotnet restore "UniRezerv.Api.csproj"
COPY . .
RUN dotnet publish "UniRezerv.Api.csproj" -c Release -o /app/publish /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "UniRezerv.Api.dll"]
