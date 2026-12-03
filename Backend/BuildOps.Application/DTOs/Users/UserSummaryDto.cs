namespace BuildOps.Application.DTOs.Users;

public class UserSummaryDto
{
    public int TotalUsers { get; set; }

    public int ActiveUsers { get; set; }

    public int InactiveUsers { get; set; }
}