"use client";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen relative flex items-center justify-center bg-[#0a0a0f] overflow-hidden px-4">
      {/* Background Animated Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 blur-[120px] rounded-full animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent-cyan/10 blur-[120px] rounded-full animate-pulse delay-700" />
      
      <div className="relative z-10 w-full flex justify-center slide-up">
        {children}
      </div>
      
      {/* Decorative lines */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03]">
        <div className="absolute top-0 bottom-0 left-[20%] w-[1px] bg-white" />
        <div className="absolute top-0 bottom-0 left-[50%] w-[1px] bg-white" />
        <div className="absolute top-0 bottom-0 left-[80%] w-[1px] bg-white" />
        <div className="absolute left-0 right-0 top-[20%] h-[1px] bg-white" />
        <div className="absolute left-0 right-0 top-[50%] h-[1px] bg-white" />
        <div className="absolute left-0 right-0 top-[80%] h-[1px] bg-white" />
      </div>
    </div>
  );
}
