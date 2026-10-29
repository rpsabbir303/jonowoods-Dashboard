import React from "react";

const Block = ({ className }) => (
  <div className={`bg-gray-200 rounded ${className}`} />
);

const ServerHealthSkeleton = () => {
  return (
    <div className="space-y-5 animate-pulse">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="bg-white rounded-xl border border-gray-200 p-5 flex items-start gap-3"
          >
            <Block className="h-10 w-10 rounded-lg" />
            <div className="flex-1 space-y-2">
              <Block className="h-3 w-24" />
              <Block className="h-5 w-28" />
              <Block className="h-5 w-32 rounded-full" />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
          <div className="flex justify-between">
            <Block className="h-9 w-40" />
            <Block className="h-6 w-16 rounded-full" />
          </div>
          <Block className="h-48 w-48 rounded-full mx-auto" />
          <div className="grid grid-cols-3 gap-2">
            {[1, 2, 3].map((i) => (
              <Block key={i} className="h-14" />
            ))}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
          <div className="flex justify-between">
            <Block className="h-9 w-40" />
            <Block className="h-6 w-16 rounded-full" />
          </div>
          <Block className="h-10 w-24" />
          <Block className="h-3 w-full rounded-full" />
          <div className="grid grid-cols-3 gap-3 pt-4">
            {[1, 2, 3].map((i) => (
              <Block key={i} className="h-16" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServerHealthSkeleton;
