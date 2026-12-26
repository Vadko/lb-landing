import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { StatsBar } from "./StatsBar";

interface StatsGameCellProps {
  name: string;
  path: string;
  imageUrl: string | null;
  value: number;
  max: number;
}

export function StatsGameCell({
  name,
  path,
  imageUrl,
  value,
  max,
}: StatsGameCellProps) {
  return (
    <div className="stats-table__game">
      <span className="stats-table__image">
        {imageUrl && <Image src={imageUrl} alt="" fill sizes="40px" />}
      </span>
      <div className="stats-table__name">
        <Link href={path} prefetch>
          {name}
        </Link>
        <StatsBar value={value} max={max} />
      </div>
    </div>
  );
}
