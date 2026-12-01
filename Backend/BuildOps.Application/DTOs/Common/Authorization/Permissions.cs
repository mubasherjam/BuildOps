namespace BuildOps.Application.Common.Authorization;

public static class Permissions
{
    public const string ClaimType = "permission";

    public static class EquipmentCategories
    {
        public const string View =
            "EquipmentCategories.View";

        public const string Create =
            "EquipmentCategories.Create";

        public const string Edit =
            "EquipmentCategories.Edit";

        public const string Delete =
            "EquipmentCategories.Delete";
    }

    public static class Users
    {
        public const string View =
            "Users.View";

        public const string Create =
            "Users.Create";

        public const string Edit =
            "Users.Edit";

        public const string AssignRoles =
            "Users.AssignRoles";
    }

    public static readonly IReadOnlyList<string> All =
        Array.AsReadOnly(new[]
        {
            EquipmentCategories.View,
            EquipmentCategories.Create,
            EquipmentCategories.Edit,
            EquipmentCategories.Delete,

            Users.View,
            Users.Create,
            Users.Edit,
            Users.AssignRoles
        });
}