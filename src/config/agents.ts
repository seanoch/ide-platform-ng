// Shared agent configuration used across the app
export interface Agent {
  id: string;
  name: string;
  role: string;
  description: string;
  color: string;
  bgColor: string;
  borderColor: string;
  textColor: string;
  image: string;
}

export const agents: Agent[] = [
  {
    id: 'tom',
    name: 'Tom',
    role: 'The Architect',
    description: 'System design & technical architecture',
    color: 'from-blue-500 to-cyan-500',
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-500/30',
    textColor: 'text-blue-400',
    image: '/agents/tom.jpg',
  },
  {
    id: 'daniel',
    name: 'Daniel',
    role: 'The UX',
    description: 'User experience & interface design',
    color: 'from-purple-500 to-pink-500',
    bgColor: 'bg-purple-500/10',
    borderColor: 'border-purple-500/30',
    textColor: 'text-purple-400',
    image: '/agents/daniel.jpg',
  },
  {
    id: 'yiftach',
    name: 'Yiftach',
    role: 'The Product Manager',
    description: 'Requirements & feature prioritization',
    color: 'from-amber-500 to-orange-500',
    bgColor: 'bg-amber-500/10',
    borderColor: 'border-amber-500/30',
    textColor: 'text-amber-400',
    image: '/agents/yiftach.jpg',
  },
];

export const getAgentById = (id: string): Agent | undefined => 
  agents.find(a => a.id === id);

// Assign an agent based on message content or type
export const getAgentForMessage = (content: string): Agent => {
  const lowerContent = content.toLowerCase();
  
  // Technical/architecture topics -> Tom
  if (lowerContent.includes('component') || 
      lowerContent.includes('architecture') || 
      lowerContent.includes('implement') ||
      lowerContent.includes('code') ||
      lowerContent.includes('function') ||
      lowerContent.includes('hook') ||
      lowerContent.includes('typescript') ||
      lowerContent.includes('fix')) {
    return agents[0]; // Tom
  }
  
  // UX/UI topics -> Daniel
  if (lowerContent.includes('ui') || 
      lowerContent.includes('ux') || 
      lowerContent.includes('design') ||
      lowerContent.includes('style') ||
      lowerContent.includes('animation') ||
      lowerContent.includes('layout') ||
      lowerContent.includes('preview')) {
    return agents[1]; // Daniel
  }
  
  // Default to Yiftach for general/product discussions
  return agents[2]; // Yiftach
};

// Get agent for asset based on type
export const getAgentForAsset = (assetType: string, assetName: string): Agent => {
  const lowerName = assetName.toLowerCase();
  
  // UI-related features -> Daniel
  if (lowerName.includes('display') || 
      lowerName.includes('filter') || 
      lowerName.includes('ui')) {
    return agents[1]; // Daniel
  }
  
  // Add/Create features -> Tom (technical)
  if (lowerName.includes('add') || 
      lowerName.includes('create') ||
      lowerName.includes('priority')) {
    return agents[0]; // Tom
  }
  
  // Default to Yiftach
  return agents[2]; // Yiftach
};

