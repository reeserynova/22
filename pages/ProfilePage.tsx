
import React from 'react';
import useAuth from '../hooks/useAuth';
import Card from '../components/ui/Card';

const ProfilePage: React.FC = () => {
  const { user } = useAuth();

  if (!user) {
    return <div>Loading user profile...</div>;
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-brand-light mb-6">My Profile</h1>
      <Card>
        <div className="flex items-center space-x-6">
          <img
            src={user.avatarUrl}
            alt="User avatar"
            className="w-24 h-24 rounded-full"
          />
          <div>
            <h2 className="text-2xl font-bold">{user.name}</h2>
            <p className="text-brand-muted">{user.email}</p>
          </div>
        </div>
        <div className="mt-6 border-t border-brand-muted/20 pt-6">
            <h3 className="text-lg font-semibold mb-4">Account Details</h3>
            {/* Placeholder for more user details */}
            <p><strong>Member ID:</strong> {user.id}</p>
            <p><strong>Member Since:</strong> January 1, 2023</p>
        </div>
      </Card>
    </div>
  );
};

export default ProfilePage;
