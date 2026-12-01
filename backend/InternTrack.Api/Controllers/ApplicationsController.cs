using InternTrack.Api.Data;
using InternTrack.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace InternTrack.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ApplicationsController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<JobApplication>>> GetAll() =>
        await db.Applications.OrderByDescending(a => a.AppliedOn).ToListAsync();

    [HttpGet("{id:int}")]
    public async Task<ActionResult<JobApplication>> Get(int id)
    {
        var item = await db.Applications.FindAsync(id);
        return item is null ? NotFound() : item;
    }

    [HttpPost]
    public async Task<ActionResult<JobApplication>> Create(JobApplication input)
    {
        input.Id = 0;
        db.Applications.Add(input);
        await db.SaveChangesAsync();
        return CreatedAtAction(nameof(Get), new { id = input.Id }, input);
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, JobApplication input)
    {
        var existing = await db.Applications.FindAsync(id);
        if (existing is null) return NotFound();

        existing.Company = input.Company;
        existing.Role = input.Role;
        existing.Status = input.Status;
        existing.AppliedOn = input.AppliedOn;
        existing.Notes = input.Notes;

        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var existing = await db.Applications.FindAsync(id);
        if (existing is null) return NotFound();

        db.Applications.Remove(existing);
        await db.SaveChangesAsync();
        return NoContent();
    }
}
