using System.Text.Json.Serialization;

namespace SteamGreen.Logic.Models.JSON
{
    public class GetSchemaForGameJson
    {
        [JsonPropertyName("game")]
        public GameSchema? Game { get; init; }
    }

    public class GameSchema
    {
        [JsonPropertyName("availableGameStats")]
        public AvailableGameStats? AvailableGameStats { get; init; }
    }

    public class AvailableGameStats
    {
        [JsonPropertyName("achievements")]
        public SchemaAchievement[]? Achievements { get; init; }
    }

    public class SchemaAchievement
    {
        [JsonPropertyName("name")]
        public string? Name { get; init; }

        [JsonPropertyName("icon")]
        public string? Icon { get; init; }
    }
}
