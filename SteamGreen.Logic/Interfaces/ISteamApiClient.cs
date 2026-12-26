using SteamGreen.Logic.Models;
using SteamGreen.Logic.Models.JSON;

namespace SteamGreen.Logic.Interfaces
{
    public interface ISteamApiClient
    {
        
        Task<SteamAPiResponse<GlobalAchievementPercentagesForAppJson>> GlobalAchievementPercentagesForApp(long gameId);
        Task<SteamAPiResponse<GetSchemaForGameJson>> GetSchemaForGame(long gameId);
        Task<SteamAPiResponse<NewsForAppJson>> NewsForApp(long gameId, int count);
        Task<SteamAPiResponse<GetPlayerSummariesJson>> GetPlayerSummaries(long playerId);
    }
}
