import Image from "next/image";

interface Provider {
  name: string;
  logo_url: string;
  link: string | null;
}

interface Props {
  providers: Provider[];
}

export default function StreamingProviders({ providers }: Props) {
  if (!providers || providers.length === 0) {
    return <p className="text-xs text-muted">스트리밍 정보 없음</p>;
  }

  return (
    <div className="flex flex-wrap gap-1.5 items-center">
      {providers.map((p) =>
        p.link ? (
          <a
            key={p.name}
            href={p.link}
            target="_blank"
            rel="noopener noreferrer"
            title={p.name}
            className="rounded-md overflow-hidden border border-border hover:border-accent hover:scale-110 transition-all"
          >
            <Image
              src={p.logo_url}
              alt={p.name}
              width={32}
              height={32}
              className="block"
              unoptimized
            />
          </a>
        ) : (
          <span
            key={p.name}
            title={p.name}
            className="rounded-md overflow-hidden border border-border"
          >
            <Image
              src={p.logo_url}
              alt={p.name}
              width={32}
              height={32}
              className="block"
              unoptimized
            />
          </span>
        )
      )}
    </div>
  );
}
