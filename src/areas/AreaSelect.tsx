import { useLang } from "../i18n/lang";
import { AREAS, findArea, type AreaId } from "./areas";

type Props = {
  selectedAreaId: AreaId | null;
  onSelectArea: (id: AreaId | null) => void;
};

// Also the keyboard way to select an area, because the map is a canvas
export function AreaSelect({ selectedAreaId, onSelectArea }: Props) {
  const { lang, content } = useLang();

  return (
    <label className="flex items-center gap-3 px-5 pb-4 text-sm md:pb-5">
      {content.area}
      <span className="relative min-w-0 flex-1">
        <select
          value={selectedAreaId ?? ""}
          onChange={(event) =>
            onSelectArea(findArea(event.target.value)?.properties.id ?? null)
          }
          className="area-select w-full cursor-pointer appearance-none truncate rounded-xl border border-lagoon bg-lagoon/50 py-2.5 ps-4 pe-10 text-base text-white hover:bg-lagoon focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
        >
          <option value="">{content.allAreas}</option>
          {AREAS.features.map(({ properties }) => (
            <option key={properties.id} value={properties.id}>
              {properties[lang]}
            </option>
          ))}
        </select>
        <svg
          viewBox="0 0 24 24"
          className="pointer-events-none absolute inset-y-0 end-3 my-auto size-5 text-shallow"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </span>
    </label>
  );
}
