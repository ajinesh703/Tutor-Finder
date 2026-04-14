// hooks/useAuth.js - Authentication hook
import { useSelector } from 'react-redux';

const useAuth = () => {
  const { user, token, isLoading, error, tutorProfile } = useSelector((state) => state.auth);

  return {
    user,
    token,
    isLoading,
    error,
    tutorProfile,
    isAuthenticated: !!token,
    isStudent: user?.role === 'student',
    isTutor: user?.role === 'tutor',
  };
};

export default useAuth;
