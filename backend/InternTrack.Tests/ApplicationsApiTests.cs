using System.Net;
using System.Net.Http.Json;
using Xunit;

namespace InternTrack.Tests;

public record ApplicationDto(int Id, string Company, string Role, string Status, string AppliedOn, string? Notes);

public class ApplicationsApiTests : IDisposable
{
    private readonly ApiFactory _factory = new();
    private readonly HttpClient _client;

    public ApplicationsApiTests()
    {
        _client = _factory.CreateClient();
    }

    public void Dispose()
    {
        _client.Dispose();
        _factory.Dispose();
    }

    private static object NewApp(string company = "Takealot", string status = "Applied") =>
        new { company, role = "Junior Developer", status, appliedOn = "2026-12-01", notes = "Via careers page" };

    private async Task<ApplicationDto> CreateAsync(string company = "Takealot")
    {
        var response = await _client.PostAsJsonAsync("/api/applications", NewApp(company));
        response.EnsureSuccessStatusCode();
        var created = await response.Content.ReadFromJsonAsync<ApplicationDto>();
        Assert.NotNull(created);
        return created;
    }

    [Fact]
    public async Task GetAll_ReturnsEmptyList_WhenNothingStored()
    {
        var items = await _client.GetFromJsonAsync<List<ApplicationDto>>("/api/applications");

        Assert.NotNull(items);
        Assert.Empty(items);
    }

    [Fact]
    public async Task Create_ReturnsCreated_AndApplicationCanBeFetched()
    {
        var response = await _client.PostAsJsonAsync("/api/applications", NewApp());

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var created = await response.Content.ReadFromJsonAsync<ApplicationDto>();
        Assert.NotNull(created);
        Assert.True(created.Id > 0);
        Assert.Equal("Takealot", created.Company);
        Assert.Equal("Applied", created.Status);

        var fetched = await _client.GetFromJsonAsync<ApplicationDto>($"/api/applications/{created.Id}");
        Assert.NotNull(fetched);
        Assert.Equal(created.Id, fetched.Id);
        Assert.Equal("2026-12-01", fetched.AppliedOn);
    }

    [Fact]
    public async Task Create_ReturnsBadRequest_WhenCompanyIsEmpty()
    {
        var response = await _client.PostAsJsonAsync("/api/applications", NewApp(company: ""));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Create_ReturnsBadRequest_ForUnknownStatus()
    {
        var response = await _client.PostAsJsonAsync("/api/applications", NewApp(status: "Nonsense"));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Get_ReturnsNotFound_ForUnknownId()
    {
        var response = await _client.GetAsync("/api/applications/999");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Update_ChangesStatus()
    {
        var created = await CreateAsync();

        var update = new { company = "Takealot", role = "Junior Developer", status = "Interview", appliedOn = "2026-12-01", notes = "Phone screen booked" };
        var response = await _client.PutAsJsonAsync($"/api/applications/{created.Id}", update);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        var fetched = await _client.GetFromJsonAsync<ApplicationDto>($"/api/applications/{created.Id}");
        Assert.NotNull(fetched);
        Assert.Equal("Interview", fetched.Status);
        Assert.Equal("Phone screen booked", fetched.Notes);
    }

    [Fact]
    public async Task Update_ReturnsNotFound_ForUnknownId()
    {
        var response = await _client.PutAsJsonAsync("/api/applications/999", NewApp());

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Delete_RemovesApplication()
    {
        var created = await CreateAsync();

        var response = await _client.DeleteAsync($"/api/applications/{created.Id}");

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        var after = await _client.GetAsync($"/api/applications/{created.Id}");
        Assert.Equal(HttpStatusCode.NotFound, after.StatusCode);
    }
}
