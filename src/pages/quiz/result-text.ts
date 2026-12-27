import { CoupleRatings } from "../../app/dog-rating";
import { Reason } from "../../app/explain-match";

type Names = [string, string] | undefined;

export const formatPercent = (percent: number): string =>
  `${Math.round(percent * 100)}%`;

/** Each partner's own match, for example "Ann: 80% · Ben: 65%". */
export const formatCouplePercents = (
  dogId: string,
  { person1, person2 }: CoupleRatings,
  names: [string, string]
): string =>
  [person1, person2]
    .map((r, i) => `${names[i]}: ${formatPercent(r[dogId].percent)}`)
    .join(" · ");

/** Says whose answer it was when only one partner's answer is meant. */
export const formatReason = ({ label, person }: Reason, names: Names): string =>
  person !== undefined && names ? `${label} (${names[person]})` : label;

export const formatReasons = (reasons: Reason[], names: Names): string =>
  reasons.map((reason) => formatReason(reason, names)).join(", ");
