export function Footer() {
  return (
    <footer className="py-12 border-t border-sys-gray bg-sys-bg">
      <div className="container px-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 bg-brand-neon rounded flex items-center justify-center">
            <div className="w-2.5 h-2.5 bg-sys-text rounded-sm" />
          </div>
          <span className="text-sys-text font-medium tracking-tight text-sm">Split</span>
        </div>

        <div className="flex items-center gap-6 text-sm text-sys-muted">
          <span className="hover:text-sys-text cursor-pointer transition-colors">Twitter</span>
          <span className="hover:text-sys-text cursor-pointer transition-colors">GitHub</span>
          <span className="hover:text-sys-text cursor-pointer transition-colors">Terms</span>
          <span className="hover:text-sys-text cursor-pointer transition-colors">Privacy</span>
        </div>

        <p className="text-sys-gray text-sm font-medium">
          © {new Date().getFullYear()} Split Inc. Powered by Dodo.
        </p>
      </div>
    </footer>
  );
}
