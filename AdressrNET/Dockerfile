# This stage is used to build the service project
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
ARG BUILD_CONFIGURATION=Release
WORKDIR /src
COPY ["Adressr.Library/Adressr.Library.csproj", "Adressr.Library/"]
COPY ["Adressr.Data/Adressr.Data.csproj", "Adressr.Data/"]
COPY ["Adressr.Service/Adressr.Service.csproj", "Adressr.Service/"]
COPY ["AdressrNET/AdressrNET.csproj", "AdressrNET/"]
RUN dotnet restore "./AdressrNET/AdressrNET.csproj"

COPY . .
WORKDIR "/src/AdressrNET"
RUN dotnet publish "./AdressrNET.csproj" -c $BUILD_CONFIGURATION -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
COPY --from=build /app/publish .

RUN mkdir -p /data/uploads && chown -R app:app /data
USER app

EXPOSE 52151
ENTRYPOINT ["dotnet", "AdressrNET.dll"]

# # This stage is used to publish the service project to be copied to the final stage
# FROM build AS publish
# ARG BUILD_CONFIGURATION=Release
# RUN dotnet publish "./AdressrNET.csproj" -c $BUILD_CONFIGURATION -o /app/publish /p:UseAppHost=false

# # This stage is used in production or when running from VS in regular mode (Default when not using the Debug configuration)
# FROM base AS final
# WORKDIR /app
# COPY --from=publish /app/publish .
# ENTRYPOINT ["dotnet", "AdressrNET.dll"]