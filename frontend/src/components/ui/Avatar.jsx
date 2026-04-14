// components/ui/Avatar.jsx - Avatar component with online status
import { getAvatarUrl } from '../../utils/helpers';

const Avatar = ({ src, name, size = 'md', isOnline, showStatus = false }) => {
  const sizes = {
    xs: 'w-8 h-8',
    sm: 'w-10 h-10',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
    xl: 'w-24 h-24',
  };

  const statusSizes = {
    xs: 'w-2.5 h-2.5',
    sm: 'w-3 h-3',
    md: 'w-3.5 h-3.5',
    lg: 'w-4 h-4',
    xl: 'w-5 h-5',
  };

  return (
    <div className="relative inline-flex shrink-0">
      <img
        src={getAvatarUrl(src, name)}
        alt={name}
        className={`${sizes[size]} rounded-full object-cover border-2 border-dark-600`}
      />
      {showStatus && (
        <span
          className={`absolute bottom-0 right-0 ${statusSizes[size]} rounded-full border-2 border-dark-900 ${
            isOnline ? 'bg-emerald-400 shadow-lg shadow-emerald-400/50' : 'bg-dark-500'
          }`}
        ></span>
      )}
    </div>
  );
};

export default Avatar;
