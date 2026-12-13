import Image from "next/image";
import hero from "@/public/brand/hero.jpg";

export default function PageHeader({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <div className="relative isolate overflow-hidden bg-night px-5 pt-36 pb-12 text-white md:px-8 md:pt-48 md:pb-16">
        <Image src={hero} alt="" fill priority placeholder="blur" sizes="100vw" className="-z-20 object-cover object-[50%_60%]" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-night via-night/80 to-night/30" />
        <div className="mx-auto max-w-6xl">
          <h1 className="text-4xl font-bold tracking-tight text-balance md:text-6xl">{title}</h1>
          <p className="mt-3 max-w-xl text-lg text-white/85">{children}</p>
        </div>
      </div>
      <div className="platform-edge" aria-hidden />
    </>
  );
}
