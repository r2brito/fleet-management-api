IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = N'fleet_db')
BEGIN
    CREATE DATABASE fleet_db;
END
GO
