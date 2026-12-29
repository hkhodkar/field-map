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
    <label className="flex items-center gap-3 px-5 pb-5 text-sm">
      {content.area}
      <select
        value={selectedAreaId ?? ""}
        onChange={(event) =>
          onSelectArea(findArea(event.target.value)?.properties.id ?? null)
        }
        className="min-w-0 flex-1 rounded-lg border border-shallow/50 bg-mangrove px-3 py-2 text-base text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
      >
        <option value="">{content.allAreas}</option>
        {AREAS.features.map(({ properties }) => (
          <option key={properties.id} value={properties.id}>
            {properties[lang]}
          </option>
        ))}
      </select>
    </label>
  );
}
