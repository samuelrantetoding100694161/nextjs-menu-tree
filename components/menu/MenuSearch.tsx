interface Props {
  value: string;
  onChange: (value: string) => void;
}

export default function MenuSearch({ value, onChange }: Props) {
  return (
    <input
      type="text"
      placeholder="Search menu..."
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="border rounded w-full p-2 mb-3"
    />
  );
}
