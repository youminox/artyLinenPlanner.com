import Link from "next/link";

export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export interface CrumbItem {
  label: string;
  href?: string;
}

export default function Breadcrumbs({ items }: { items: CrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-5 text-sm text-[#5c554c]">
      <ol className="flex flex-wrap items-center gap-1.5">
        <li>
          <Link href="/" className="hover:text-[#1f4d3a] hover:underline">
            Home
          </Link>
        </li>
        {items.map((item, idx) => (
          <li key={idx} className="flex items-center gap-1.5">
            <span aria-hidden="true" className="text-[#b8893a]">
              /
            </span>
            {item.href ? (
              <Link href={item.href} className="hover:text-[#1f4d3a] hover:underline">
                {item.label}
              </Link>
            ) : (
              <span className="font-medium text-[#1a1815]">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
