import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User, Settings } from "lucide-react";
import { toast } from "sonner";

interface UserPanel {
  id: number;
  audioLevel: number;
}

const getGridLayout = (userCount: number, width: number, height: number) => {
  const minIconSize = 60;
  const maxPanelSize = 300;
  const aspectRatio = width / Math.max(height, 1);
  const cols = Math.max(1, Math.ceil(Math.sqrt(userCount * aspectRatio)));
  const rows = Math.max(1, Math.ceil(userCount / cols));
  const size = Math.min(
    maxPanelSize,
    Math.max(minIconSize, Math.min(width / cols, height / rows)),
  );
  return {
    gridTemplateColumns: `repeat(${cols}, ${size}px)`,
    gridTemplateRows: `repeat(${rows}, ${size}px)`,
    gap: "4px",
    justifyContent: "center",
    alignContent: "center",
  } as React.CSSProperties;
};

const Index = () => {
  const [users, setUsers] = useState<UserPanel[]>([]);
  const [screen, setScreen] = useState({
    width: window.innerWidth,
    height: window.innerHeight - 64,
  });

  useEffect(() => {
    const onResize = () =>
      setScreen({ width: window.innerWidth, height: window.innerHeight - 64 });
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setUsers((prev) =>
        prev.map((u) => ({ ...u, audioLevel: Math.random() > 0.5 ? 100 : 0 })),
      );
    }, 100);
    return () => clearInterval(interval);
  }, []);

  const maxUsers = Math.floor((screen.width * screen.height) / (60 * 60));

  const addUser = () => {
    if (users.length >= maxUsers) {
      toast("مزید صارفین نہیں شامل کر سکتے۔");
      return;
    }
    setUsers((prev) => [...prev, { id: prev.length + 1, audioLevel: 0 }]);
    toast("نیا صارف شامل ہو گیا");
  };

  const removeUser = () => {
    if (users.length > 0) {
      setUsers((prev) => prev.slice(0, -1));
      toast("صارف چلا گیا");
    }
  };

  const layout = getGridLayout(users.length, screen.width, screen.height);

  return (
    <div className="h-screen w-screen overflow-hidden bg-background">
      <header className="h-16 bg-primary text-white shadow-lg">
        <div className="container h-full mx-auto flex justify-between items-center px-4">
          <Button variant="ghost" size="icon">
            <Settings className="h-6 w-6" />
          </Button>
          <h1 className="text-2xl font-bold urdu">انسان سے انسان</h1>
          <div className="w-[100px]" />
        </div>
      </header>

      <main className="flex h-[calc(100vh-4rem)]">
        {users.length === 0 ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center space-y-4">
              <h2 className="text-2xl font-bold urdu">خوش آمدید</h2>
              <p className="urdu">نئے صارف کو شامل کرنے کے لیے نیچے دیئے گئے بٹن پر کلک کریں</p>
            </div>
          </div>
        ) : (
          <div className="flex-1 p-4 grid panel-transition" style={layout}>
            {users.map((user) => (
              <Card
                key={user.id}
                className={`relative flex items-center justify-center overflow-hidden bg-gray-900 ${
                  user.audioLevel > 0 ? "ring-2 ring-primary" : ""
                }`}
              >
                <div className="flex flex-col items-center gap-2">
                  <User className="h-8 w-8 text-primary" />
                  <span className="text-white text-sm">{user.id}</span>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>

      <div className="fixed bottom-4 right-4 flex gap-2">
        <Button onClick={removeUser} variant="outline">صارف کم کریں</Button>
        <Button onClick={addUser}>نیا صارف شامل کریں</Button>
      </div>
    </div>
  );
};

export default Index;
