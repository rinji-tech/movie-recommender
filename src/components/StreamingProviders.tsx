import Image from "next/image";

interface Provider {
  name: string;
  logo_url: string;
  link: string | null;
  type: "streaming" | "rent" | "buy";
}

interface Props {
  providers: Provider[];
  title: string;
}

const TYPE_LABELS: Record<string, string> = {
  streaming: "STREAMING",
  rent: "RENT",
  buy: "BUY",
};

function platformUrl(providerName: string, title: string, fallback: string | null): string {
  const q = encodeURIComponent(title);
  const name = providerName.toLowerCase();

  if (name.includes("netflix")) return `https://www.netflix.com/kr/search?q=${q}`;
  if (name.includes("disney")) return `https://www.disneyplus.com/search?q=${q}`;
  if (name.includes("watcha")) return `https://watcha.com/search?query=${q}`;
  if (name.includes("wavve")) return `https://www.wavve.com/search?searchWord=${q}`;
  if (name.includes("coupang")) return `https://www.coupangplay.com/search?keyword=${q}`;
  if (name.includes("apple")) return `https://tv.apple.com/search?term=${q}`;
  if (name.includes("google play") || name.includes("google")) return `https://play.google.com/store/search?q=${q}&c=movies`;
  if (name.includes("amazon") || name.includes("prime")) return `https://www.amazon.com/s?k=${q}&i=instant-video`;
  if (name.includes("youtube")) return `https://www.youtube.com/results?search_query=${q}`;
  if (name.includes("naver") || name.includes("series")) return `https://serieson.naver.com/search?query=${q}`;
  if (name.includes("laftel")) return `https://laftel.net/search?keyword=${q}`;

  return fallback ?? `https://www.justwatch.com/kr/search?q=${q}`;
}

export default function StreamingProviders({ providers, title }: Props) {
  if (!providers || providers.length === 0) {
    return <p className="mono text-white/20" style={{ fontSize: "9px" }}>정보 없음</p>;
  }

  // 스트리밍에 있는 플랫폼은 rent/buy에서 제외 (중복 방지)
  // rent와 buy는 서로 중복 허용 (대여/구매는 별개)
  const streamingNames = new Set<string>();
  const grouped: Record<string, Provider[]> = {};

  grouped["streaming"] = [];
  for (const p of providers.filter((x) => x.type === "streaming")) {
    if (!streamingNames.has(p.name)) {
      streamingNames.add(p.name);
      grouped["streaming"].push(p);
    }
  }

  for (const type of ["rent", "buy"]) {
    const seen = new Set<string>();
    grouped[type] = [];
    for (const p of providers.filter((x) => x.type === type)) {
      if (!streamingNames.has(p.name) && !seen.has(p.name)) {
        seen.add(p.name);
        grouped[type].push(p);
      }
    }
  }

  const order = ["streaming", "rent", "buy"];

  return (
    <div className="flex flex-wrap items-center gap-2">
      {order.map((type) => {
        const items = grouped[type];
        if (!items || items.length === 0) return null;
        return (
          <div key={type} className="flex items-center gap-1.5">
            <span className="mono text-white/20 flex-shrink-0" style={{ fontSize: "8px", letterSpacing: "0.2em" }}>
              {TYPE_LABELS[type]}
            </span>
            {items.slice(0, 5).map((p) => (
              <a
                key={p.name}
                href={platformUrl(p.name, title, p.link)}
                target="_blank"
                rel="noopener noreferrer"
                title={p.name}
                className="rounded-md overflow-hidden border border-white/10 hover:border-white/30 hover:scale-110 transition-all"
              >
                <Image src={p.logo_url} alt={p.name} width={28} height={28} className="block" unoptimized />
              </a>
            ))}
          </div>
        );
      })}
    </div>
  );
}
