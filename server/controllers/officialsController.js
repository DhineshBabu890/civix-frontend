import Petition from '../models/Petition.js';
import Poll from '../models/Poll.js';
import Notification from '../models/Notification.js';

// Get all achieved petitions (admin only)
export const getAchievedPetitions = async (req, res) => {
  try {
    const { search, category, location, sort } = req.query;
    
    let query = { status: 'achieved' };
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (category) query.category = category;
    if (location) query.location = { $regex: location, $options: 'i' };
    
    let sortOption = { createdAt: -1 };
    if (sort === 'oldest') sortOption = { createdAt: 1 };
    if (sort === 'mostSignatures') sortOption = { 'signatures': -1 };
    
    const petitions = await Petition.find(query)
      .populate('createdBy', 'name email location')
      .sort(sortOption);
    
    res.json(petitions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all polls (admin only)
export const getAllPolls = async (req, res) => {
  try {
    const { search, category, location, status, sort } = req.query;
    
    let query = {};
    
    if (search) {
      query.$or = [
        { question: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (category) query.category = category;
    if (location) query.location = { $regex: location, $options: 'i' };
    if (status) query.status = status;
    
    let sortOption = { createdAt: -1 };
    if (sort === 'oldest') sortOption = { createdAt: 1 };
    if (sort === 'mostVotes') sortOption = { 'totalVotes': -1 };
    
    const polls = await Poll.find(query)
      .populate('createdBy', 'name email location')
      .sort(sortOption);
    
    res.json(polls);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Implement petition (admin takes action)
export const implementPetition = async (req, res) => {
  try {
    const { id } = req.params;
    
    const petition = await Petition.findById(id).populate('createdBy');
    if (!petition) {
      return res.status(404).json({ message: 'Petition not found' });
    }
    
    if (petition.status !== 'achieved') {
      return res.status(400).json({ message: 'Only achieved petitions can be implemented' });
    }
    
    petition.status = 'implemented';
    petition.implementedBy = req.user._id;
    petition.implementedAt = new Date();
    await petition.save();
    
    // Create notification for petition creator
    await Notification.create({
      user: petition.createdBy._id,
      type: 'petition_approved',
      title: 'Petition Approved!',
      message: `Great news! Your petition "${petition.title}" has been approved and will be implemented in the coming days.`,
      petitionId: petition._id
    });
    
    // Create notifications for all signers
    const signerIds = petition.signatures.map(sig => sig.user).filter(userId => 
      userId && userId.toString() !== petition.createdBy._id.toString()
    );
    
    const uniqueSignerIds = [...new Set(signerIds.map(id => id.toString()))];
    
    for (const signerId of uniqueSignerIds) {
      await Notification.create({
        user: signerId,
        type: 'petition_approved',
        title: 'Petition You Signed Approved!',
        message: `The petition "${petition.title}" that you signed has been approved and will be implemented soon!`,
        petitionId: petition._id
      });
    }
    
    res.json({ message: 'Petition marked as implemented', petition });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete petition with reason (admin only)
export const deletePetitionByAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    
    if (!reason || reason.trim() === '') {
      return res.status(400).json({ message: 'Deletion reason is required' });
    }
    
    const petition = await Petition.findById(id).populate('createdBy');
    if (!petition) {
      return res.status(404).json({ message: 'Petition not found' });
    }
    
    const petitionTitle = petition.title;
    const creatorId = petition.createdBy._id;
    
    // Create notification for petition creator
    await Notification.create({
      user: creatorId,
      type: 'petition_deleted',
      title: 'Petition Removed',
      message: `Your petition "${petitionTitle}" has been removed by admin. Reason: ${reason}`,
      reason: reason
    });
    
    // Create notifications for all signers
    const signerIds = petition.signatures.map(sig => sig.user).filter(userId => 
      userId && userId.toString() !== creatorId.toString()
    );
    
    const uniqueSignerIds = [...new Set(signerIds.map(id => id.toString()))];
    
    for (const signerId of uniqueSignerIds) {
      await Notification.create({
        user: signerId,
        type: 'petition_deleted',
        title: 'Petition Removed',
        message: `The petition "${petitionTitle}" that you signed has been removed. Reason: ${reason}`,
        reason: reason
      });
    }
    
    await Petition.findByIdAndDelete(id);
    
    res.json({ message: 'Petition deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete poll with reason (admin only)
export const deletePollByAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    
    if (!reason || reason.trim() === '') {
      return res.status(400).json({ message: 'Deletion reason is required' });
    }
    
    const poll = await Poll.findById(id).populate('createdBy');
    if (!poll) {
      return res.status(404).json({ message: 'Poll not found' });
    }
    
    const pollQuestion = poll.question;
    const creatorId = poll.createdBy._id;
    
    // Create notification for poll creator
    await Notification.create({
      user: creatorId,
      type: 'poll_deleted',
      title: 'Poll Removed',
      message: `Your poll "${pollQuestion}" has been removed by admin. Reason: ${reason}`,
      reason: reason
    });
    
    // Create notifications for all voters
    const voterIds = poll.options.flatMap(opt => opt.votes.map(vote => vote.user)).filter(userId => 
      userId && userId.toString() !== creatorId.toString()
    );
    
    const uniqueVoterIds = [...new Set(voterIds.map(id => id.toString()))];
    
    for (const voterId of uniqueVoterIds) {
      await Notification.create({
        user: voterId,
        type: 'poll_deleted',
        title: 'Poll Removed',
        message: `The poll "${pollQuestion}" that you voted on has been removed. Reason: ${reason}`,
        reason: reason
      });
    }
    
    await Poll.findByIdAndDelete(id);
    
    res.json({ message: 'Poll deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
