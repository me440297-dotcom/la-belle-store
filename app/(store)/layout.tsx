import Header from "../components/Header";
import Footer from "../components/Footer";
import MobileBottomDock from "../components/MobileBottomDock";

export const dynamic = "force-dynamic";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen pb-16 md:pb-0">
      <Header />
      <main className="flex-grow">{children}</main>
      <Footer />
      <MobileBottomDock />
    </div>
  );
}
