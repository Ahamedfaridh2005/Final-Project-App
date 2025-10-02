import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Trophy, Award, Medal } from "lucide-react";

interface LeaderboardEntry {
  id: string;
  name: string;
  initials: string;
  points: number;
  rating: number;
}

const mockLeaderboardData: LeaderboardEntry[] = [
  { id: "1", name: "Arjun Sharma", initials: "AS", points: 3545, rating: 5 },
  { id: "2", name: "Priya Patel", initials: "PP", points: 3324, rating: 5 },
  { id: "3", name: "Rahul Kumar", initials: "RK", points: 2890, rating: 4 },
  { id: "4", name: "Sneha Reddy", initials: "SR", points: 2690, rating: 4 },
  { id: "5", name: "Vikram Singh", initials: "VS", points: 2345, rating: 4 },
  { id: "6", name: "Anjali Verma", initials: "AV", points: 1980, rating: 3 },
  { id: "7", name: "Ravi Nair", initials: "RN", points: 1750, rating: 3 },
  { id: "8", name: "Kavya Iyer", initials: "KI", points: 1620, rating: 3 },
  { id: "9", name: "Aditya Gupta", initials: "AG", points: 1450, rating: 2 },
  { id: "10", name: "Meera Joshi", initials: "MJ", points: 1280, rating: 2 },
];

const currentUserRank = {
  rank: 15,
  totalCitizens: 127,
  points: 845,
  initials: "YU",
};

const getRankIcon = (rank: number) => {
  if (rank === 1) return <Trophy className="h-5 w-5 text-yellow-500" />;
  if (rank === 2) return <Award className="h-5 w-5 text-gray-400" />;
  if (rank === 3) return <Medal className="h-5 w-5 text-amber-600" />;
  return null;
};

const StarRating = ({ rating }: { rating: number }) => {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <span key={star} className={star <= rating ? "text-yellow-400" : "text-gray-300"}>
          ★
        </span>
      ))}
    </div>
  );
};

export const Leaderboard = () => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center gap-2">
          <Trophy className="h-8 w-8 text-yellow-500" />
          <h2 className="text-3xl font-bold text-foreground">Community Leaderboard</h2>
        </div>
        <p className="text-muted-foreground">
          Top contributors making a difference in our community
        </p>
      </div>

      {/* Leaderboard List */}
      <div className="space-y-3">
        {mockLeaderboardData.map((entry, index) => {
          const rank = index + 1;
          const isTopThree = rank <= 3;

          return (
            <Card
              key={entry.id}
              className={`transition-all hover:shadow-md ${
                isTopThree ? "bg-blue-50/50" : "bg-card"
              }`}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  {/* Rank or Medal Icon */}
                  <div className="w-8 flex items-center justify-center">
                    {getRankIcon(rank) || (
                      <span className="text-muted-foreground font-semibold">{rank}</span>
                    )}
                  </div>

                  {/* Avatar */}
                  <Avatar className="h-12 w-12 bg-blue-600">
                    <AvatarFallback className="bg-blue-600 text-white font-semibold">
                      {entry.initials}
                    </AvatarFallback>
                  </Avatar>

                  {/* Name and Rating */}
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground">{entry.name}</h3>
                    <StarRating rating={entry.rating} />
                  </div>

                  {/* Points */}
                  <div className="text-right">
                    <p className="text-2xl font-bold text-blue-600">{entry.points}</p>
                    <p className="text-sm text-muted-foreground">points</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}

        {/* Current User Rank */}
        <Card className="bg-blue-100/80 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              {/* Avatar */}
              <Avatar className="h-12 w-12 bg-blue-600">
                <AvatarFallback className="bg-blue-600 text-white font-semibold">
                  {currentUserRank.initials}
                </AvatarFallback>
              </Avatar>

              {/* Rank Info */}
              <div className="flex-1">
                <h3 className="font-semibold text-foreground">Your Rank</h3>
                <p className="text-sm text-muted-foreground">
                  #{currentUserRank.rank} out of {currentUserRank.totalCitizens} citizens
                </p>
              </div>

              {/* Points */}
              <div className="text-right">
                <p className="text-2xl font-bold text-blue-600">{currentUserRank.points}</p>
                <p className="text-sm text-muted-foreground">points</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
