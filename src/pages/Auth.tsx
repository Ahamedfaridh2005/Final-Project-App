import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Building2, User, Users, LogIn, UserPlus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "@/hooks/use-toast";

const Auth = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [userType, setUserType] = useState<'user' | 'official'>('user');
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (userType === 'official') {
      // Redirect to admin dashboard
      navigate('/admin');
      toast({
        title: "Welcome Administrator!",
        description: "Successfully signed in to the admin portal.",
      });
    } else {
      // Redirect to user dashboard
      navigate('/dashboard');
      toast({
        title: "Welcome!",
        description: "Successfully signed in to your dashboard.",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-hero flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <Building2 className="h-8 w-8 text-white" />
            <span className="text-2xl font-bold text-white">Civic Report</span>
          </div>
          <p className="text-white/90">Choose your account type to continue</p>
        </div>

        <Card className="shadow-civic">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center gap-2">
              {isSignUp ? <UserPlus className="h-5 w-5" /> : <LogIn className="h-5 w-5" />}
              {isSignUp ? 'Create Account' : 'Sign In'}
            </CardTitle>
            <CardDescription>
              Access your civic reporting platform
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={userType} onValueChange={(value) => setUserType(value as 'user' | 'official')}>
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="user" className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  User
                </TabsTrigger>
                <TabsTrigger value="official" className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Official
                </TabsTrigger>
              </TabsList>

              <TabsContent value="user">
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="user-email">Email</Label>
                    <Input 
                      id="user-email" 
                      type="email" 
                      placeholder="citizen@example.com"
                      required 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="user-password">Password</Label>
                    <Input 
                      id="user-password" 
                      type="password" 
                      placeholder="••••••••"
                      required 
                    />
                  </div>
                  {isSignUp && (
                    <div className="space-y-2">
                      <Label htmlFor="user-name">Full Name</Label>
                      <Input 
                        id="user-name" 
                        type="text" 
                        placeholder="Your full name"
                        required 
                      />
                    </div>
                  )}
                  <Button type="submit" className="w-full bg-civic-blue hover:bg-civic-blue-dark">
                    {isSignUp ? 'Create User Account' : 'Sign In as User'}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="official">
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="official-email">Official Email</Label>
                    <Input 
                      id="official-email" 
                      type="email" 
                      placeholder="official@government.org"
                      required 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="official-password">Password</Label>
                    <Input 
                      id="official-password" 
                      type="password" 
                      placeholder="••••••••"
                      required 
                    />
                  </div>
                  {isSignUp && (
                    <>
                      <div className="space-y-2">
                        <Label htmlFor="official-name">Full Name</Label>
                        <Input 
                          id="official-name" 
                          type="text" 
                          placeholder="Your full name"
                          required 
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="department">Department</Label>
                        <Input 
                          id="department" 
                          type="text" 
                          placeholder="Department/Agency"
                          required 
                        />
                      </div>
                    </>
                  )}
                  <Button type="submit" className="w-full bg-civic-green hover:bg-civic-green/90">
                    {isSignUp ? 'Create Official Account' : 'Sign In as Official'}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>

            <div className="mt-4 text-center text-sm">
              <button
                type="button"
                onClick={() => setIsSignUp(!isSignUp)}
                className="text-civic-blue hover:underline"
              >
                {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
              </button>
            </div>
          </CardContent>
        </Card>

        <div className="text-center mt-6">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/')}
            className="text-white hover:bg-white/10"
          >
            ← Back to Home
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Auth;