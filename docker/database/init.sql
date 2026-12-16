IF DB_ID(N'Adressr') IS NULL CREATE DATABASE [Adressr];
GO

IF NOT EXISTS (SELECT 1 FROM sys.server_principals WHERE name = N'adressr_app')
    CREATE LOGIN [adressr_app] WITH PASSWORD = N'$(APP_PASSWORD)', CHECK_POLICY = ON;
GO

USE [Adressr];
GO

IF NOT EXISTS (SELECT 1 FROM sys.database_principals WHERE name = N'adressr_app')
    CREATE USER [adressr_app] FOR LOGIN [adressr_app];
GO

ALTER ROLE db_datareader ADD MEMBER [adressr_app];
ALTER ROLE db_datawriter ADD MEMBER [adressr_app];
GO