
"use client";

"use client";

export const PrimaryButton = ({
  children,
  onClick,
}: {
  children: string;
  onClick?: () => void;
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="relative overflow-hidden h-[32px] px-3 py-1.5 mr-4 
                 text-sm font-semibold rounded-lg
                 focus:ring-2 focus:ring-blue-400 focus:outline-none
                 hover:opacity-90 disabled:opacity-80 disabled:hover:opacity-80"
    >
      {/* background overlay */}
      <div className="absolute inset-0 bg-blue-500 opacity-20"></div>

      {/* text layer */}
      <div className="relative flex flex-row items-center justify-center gap-2">
        <p className="text-blue-500">{children}</p>
      </div>
    </button>
  );
};



export const SuccessButton = ({
  children,
  onClick,
}: {
  children: string;
  onClick?: () => void;
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="relative overflow-hidden h-[32px] px-3 py-1.5 mr-4 text-sm font-semibold rounded-lg 
                 focus:ring-2 focus:ring-green-400 focus:outline-none 
                 hover:opacity-90 disabled:opacity-80 disabled:hover:opacity-80"
    >
      {/* subtle green background overlay */}
      <div className="absolute inset-0 bg-green-500 opacity-20"></div>

      {/* text layer */}
      <div className="relative flex flex-row items-center justify-center gap-2">
        <p className="text-green-500">{children}</p>
      </div>
    </button>
  );
};
