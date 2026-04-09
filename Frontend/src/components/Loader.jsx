import { Loader2 } from 'lucide-react';

const Loader = ({ className = "" }) => {
  return (
    <div className={`flex justify-center items-center ${className}`}>
      <Loader2 className="animate-spin text-blue-500 w-8 h-8" />
    </div>
  );
};

export default Loader;
