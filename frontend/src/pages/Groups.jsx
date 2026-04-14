// pages/Groups.jsx - Groups page
import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchGroups, fetchDiscoverGroups, createGroup, joinGroup, leaveGroup } from '../store/slices/groupSlice';
import useAuth from '../hooks/useAuth';
import Avatar from '../components/ui/Avatar';
import Modal from '../components/ui/Modal';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { timeAgo } from '../utils/helpers';

const Groups = () => {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const { myGroups, discoverGroups } = useSelector((state) => state.groups);
  const [activeTab, setActiveTab] = useState('my');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newGroup, setNewGroup] = useState({ name: '', description: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      dispatch(fetchGroups()),
      dispatch(fetchDiscoverGroups()),
    ]).finally(() => setLoading(false));
  }, [dispatch]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newGroup.name.trim()) return;
    await dispatch(createGroup(newGroup));
    setShowCreateModal(false);
    setNewGroup({ name: '', description: '' });
  };

  const handleJoin = async (groupId) => {
    await dispatch(joinGroup(groupId));
    dispatch(fetchGroups());
  };

  const handleLeave = async (groupId) => {
    await dispatch(leaveGroup(groupId));
  };

  if (loading) {
    return (
      <div className="page-container flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner size="lg" text="Loading groups..." />
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="section-title">👥 Groups</h1>
            <p className="section-subtitle">Study together with peers and tutors</p>
          </div>
          <button onClick={() => setShowCreateModal(true)} className="btn-primary">
            + Create Group
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 bg-dark-900 rounded-xl p-1 border border-dark-800">
          <button
            onClick={() => setActiveTab('my')}
            className={`flex-1 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'my' ? 'bg-primary-500 text-white shadow-lg' : 'text-dark-400 hover:text-white'
            }`}
          >
            My Groups ({myGroups.length})
          </button>
          <button
            onClick={() => setActiveTab('discover')}
            className={`flex-1 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'discover' ? 'bg-primary-500 text-white shadow-lg' : 'text-dark-400 hover:text-white'
            }`}
          >
            Discover
          </button>
        </div>

        {/* Group List */}
        <div className="grid gap-4 sm:grid-cols-2">
          {activeTab === 'my' ? (
            myGroups.length === 0 ? (
              <div className="col-span-2 glass-card p-12 text-center">
                <p className="text-4xl mb-3">👥</p>
                <p className="text-white font-semibold mb-2">No groups yet</p>
                <p className="text-dark-400 text-sm mb-4">Create a group or discover existing ones</p>
                <button onClick={() => setActiveTab('discover')} className="btn-secondary text-sm">
                  Discover Groups
                </button>
              </div>
            ) : (
              myGroups.map((group) => (
                <div key={group._id} className="glass-card-hover p-5">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary-500/20 to-accent-500/20 rounded-xl flex items-center justify-center text-xl shrink-0">
                      👥
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-semibold text-white truncate">{group.name}</h3>
                      {group.description && (
                        <p className="text-sm text-dark-400 mt-1 line-clamp-2">{group.description}</p>
                      )}
                      <div className="flex items-center gap-4 mt-3 text-xs text-dark-400">
                        <span>{group.members?.length || 0} members</span>
                        <span>{timeAgo(group.createdAt)}</span>
                        {group.admin?._id === user?._id && <span className="badge-accent text-[10px]">Admin</span>}
                      </div>
                      <div className="flex gap-2 mt-3">
                        <Link to={`/groups/${group._id}`} className="btn-primary text-xs !px-4 !py-2">
                          Open
                        </Link>
                        {group.admin?._id !== user?._id && (
                          <button onClick={() => handleLeave(group._id)} className="btn-ghost text-xs text-red-400 hover:text-red-300">
                            Leave
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )
          ) : (
            discoverGroups.length === 0 ? (
              <div className="col-span-2 glass-card p-12 text-center">
                <p className="text-4xl mb-3">🔍</p>
                <p className="text-white font-semibold mb-2">No groups to discover</p>
                <p className="text-dark-400 text-sm">You've joined all available groups!</p>
              </div>
            ) : (
              discoverGroups.map((group) => (
                <div key={group._id} className="glass-card-hover p-5">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-accent-500/20 to-primary-500/20 rounded-xl flex items-center justify-center text-xl shrink-0">
                      👥
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-white">{group.name}</h3>
                      <p className="text-sm text-dark-400 mt-1">{group.description || 'No description'}</p>
                      <div className="flex items-center gap-4 mt-3 text-xs text-dark-400">
                        <span>{group.memberCount || group.members?.length || 0} members</span>
                      </div>
                      <button onClick={() => handleJoin(group._id)} className="btn-primary text-xs !px-4 !py-2 mt-3">
                        Join Group
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )
          )}
        </div>
      </div>

      {/* Create Group Modal */}
      <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} title="Create New Group">
        <form onSubmit={handleCreate} className="space-y-5">
          <div>
            <label className="input-label">Group Name</label>
            <input
              type="text"
              value={newGroup.name}
              onChange={(e) => setNewGroup({ ...newGroup, name: e.target.value })}
              placeholder="e.g., Mathematics Study Group"
              className="input-field"
              required
              maxLength={100}
            />
          </div>
          <div>
            <label className="input-label">Description (optional)</label>
            <textarea
              value={newGroup.description}
              onChange={(e) => setNewGroup({ ...newGroup, description: e.target.value })}
              placeholder="What is this group about?"
              rows={3}
              className="input-field resize-none"
              maxLength={500}
            />
          </div>
          <div className="flex gap-3 justify-end">
            <button type="button" onClick={() => setShowCreateModal(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Create Group
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Groups;
