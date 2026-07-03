import Link from "next/link";

export default function InfoPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-900 via-blue-800 to-blue-900 text-white flex flex-col">
      <section className="flex-1 flex flex-col items-center justify-center px-4 py-16">
        <div className="max-w-3xl text-center">
          <span className="inline-flex items-center rounded-full border border-blue-300/40 bg-blue-800/40 px-3 py-1 text-xs font-medium tracking-wide uppercase mb-4">
            SaaS Sales Platform
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold mb-4 leading-tight">
            Transform your business with us
          </h1>
          <p className="text-sm sm:text-base md:text-lg text-blue-100/90 mb-6">
            Turn chaos into control and Run your business with our instant AI
            assistant Sales Platform!
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/contact"
              className="px-6 py-2.5 rounded-md cursor-pointer bg-white text-blue-800 font-semibold text-sm shadow-sm hover:bg-blue-50 transition-colors inline-block text-center"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-blue-950/60 border-t border-blue-500/30 px-4 py-10 flex justify-center">
        <div className="w-full max-w-4xl rounded-xl overflow-hidden border border-blue-500/40 bg-blue-900/60 shadow-lg">
          <video
            width={320}
            height={240}
            controls
            preload="none"
            poster="/thumbnail.png"
            className="w-full h-full object-cover"
          >
            <source src="/Paper_to_SaaS_Intelligence.mp4" type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        </div>
      </section>
    </main>
  );
}
