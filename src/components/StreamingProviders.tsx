import Image from "next/image";

interface Provider {
  name: string;
  logo_url: string;
  link: string | null;
  type: "streaming" | "rent" | "buy";
}

interface Props {
  providers: Provider[];
}

const TYPE_LABELS: Record<string, string> = {
  streaming: "STREAMING",
  rent: "RENT",
  buy: "BUY",
};

export default function StreamingProviders({ providers }: Props) {
  if (!providers || providers.length === 0) {
    return <p className="mono text-white/20" style={{ fontSize: "9px" }}>정보 없음</p>;
  }

  // Group by type, deduplicate by name within each type
  const grouped: Record<string, Provider[]> = {};
  for (const p of providers) {
    if (!grouped[p.type]) grouped[p.type] = [];
    if (!grouped[p.type].some((x) => x.name === p.name)) {
      grouped[p.type].push(p);
    }
  }

  const order = ["streaming", "rent", "buy"];

  return (
    <div className="flex flex-col gap-2">
      {order.map((type) => {
        const items = grouped[type];
        if (!items || items.length === 0) return null;
        return (
          <div key={type} className="flex items-center gap-2">
            <span className="mono text-white/20 flex-shrink-0 w-16" style={{ fontSize: "8px", letterSpacing: "0.2em" }}>
              {TYPE_LABELS[type]}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {items.slice(0, 5).map((p) =>
                p.link ? (
                  <a
                    key={p.name}
                    href={p.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={p.name}
                    className="rounded-md overflow-hidden border border-white/10 hover:border-white/30 hover:scale-110 transition-all"
                  >
                    <Image src={p.logo_url} alt={p.name} width={28} height={28} className="block" unoptimized />
                  </a>
                ) : (
                  <span key={p.name} title={p.name} className="rounded-md overflow-hidden border border-white/10">
                    <Image src={p.logo_url} alt={p.name} width={28} height={28} className="block" unoptimized />
                  </span>
                )
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
