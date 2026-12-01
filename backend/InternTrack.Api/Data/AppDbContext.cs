using InternTrack.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace InternTrack.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<JobApplication> Applications => Set<JobApplication>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        b.Entity<JobApplication>()
            .Property(a => a.Status)
            .HasConversion<string>()
            .HasMaxLength(20);
    }
}
