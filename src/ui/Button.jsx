export default function Button({
  children,
  onClick,
  variant = "primary",
  disabled = false,
}) {
  const styles = {
    primary:
      "bg-blue-600 text-white hover:bg-blue-700",
    secondary:
      "bg-gray-100 text-gray-700 hover:bg-gray-200",
  };

  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className={`
        px-4 py-2 mr-2 rounded-lg text-sm font-medium
        transition disabled:opacity-50 disabled:cursor-not-allowed
        ${styles[variant]}
      `}
    >
      {children}
    </button>
  );
}
