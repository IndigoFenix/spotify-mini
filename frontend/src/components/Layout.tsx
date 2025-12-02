import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Player } from './Player';
import { Header } from './Header';

export function Layout() {
  return (
    <div className="h-screen flex flex-col bg-spotify-black">
      <div className="flex-1 flex overflow-hidden">
        <Sidebar />
        <main className="flex-1 bg-gradient-to-b from-spotify-gray to-spotify-black overflow-y-auto">
          <Header />
          <div className="px-8 pb-8">
            <Outlet />
          </div>
        </main>
      </div>
      <Player />
    </div>
  );
}
