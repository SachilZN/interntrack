using System.ComponentModel.DataAnnotations;

namespace InternTrack.Api.Models;

public enum ApplicationStatus { Wishlist, Applied, Interview, Offer, Rejected }

public class JobApplication
{
    public int Id { get; set; }

    [Required, MaxLength(150)]
    public string Company { get; set; } = string.Empty;

    [Required, MaxLength(150)]
    public string Role { get; set; } = string.Empty;

    public ApplicationStatus Status { get; set; } = ApplicationStatus.Wishlist;

    public DateOnly AppliedOn { get; set; }

    public string? Notes { get; set; }
}
