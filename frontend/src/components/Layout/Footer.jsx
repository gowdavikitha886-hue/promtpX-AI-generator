export default function Footer() {
  return (
    <footer className="border-t border-white/5 py-6 mt-auto">
      <div className="max-w-7xl mx-auto px-4 text-center">
        <p className="text-gray-500 text-sm">
          Built with <span className="text-primary-400">♥</span> by PromptX AI Studio &copy; {new Date().getFullYear()}
        </p>
      </div>
    </footer>
  );
}
