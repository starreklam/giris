export default function Btn({ onClick, children, variant = "primary", small }) {
  return (
    <button onClick={onClick} className={`sr-btn sr-btn-${variant}${small ? " sr-btn-sm" : ""}`}>
      {children}
    </button>
  );
}
