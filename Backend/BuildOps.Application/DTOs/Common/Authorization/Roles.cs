namespace BuildOps.Application.Common.Authorization;

public static class Roles
{
    public const string Administrator = "Administrator";

    public const string EquipmentManager = "EquipmentManager";

    public const string Accountant = "Accountant";

    public const string HRManager = "HRManager";

    public const string SiteEngineer = "SiteEngineer";

    public const string Viewer = "Viewer";

    public static readonly IReadOnlyList<string> All =
        Array.AsReadOnly(new[]
        {
            Administrator,
            EquipmentManager,
            Accountant,
            HRManager,
            SiteEngineer,
            Viewer
        });
}