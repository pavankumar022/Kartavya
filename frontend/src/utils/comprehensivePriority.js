// Comprehensive priority system combining AI, location, social engagement, and government routing
import { analyzeImageForPriority, getTimeBasedPriority, adjustPriority } from './aiAnalysis';
import { calculateLocationPriority } from './locationPriority';
import { calculateEngagementScore, getCommunityImpactMultiplier } from './socialEngagement';

const PRIORITY_VALUES = {
  low: 1,
  medium: 2,
  high: 3,
  critical: 4
};

const VALUE_TO_PRIORITY = {
  1: 'low',
  2: 'medium', 
  3: 'high',
  4: 'critical'
};

const GOVERNMENT_DEPARTMENTS = {
  potholes: {
    primary: 'Public Works Department (PWD)',
    secondary: 'Municipal Corporation',
    emergency: 'Traffic Police (if blocking traffic)'
  },
  garbage: {
    primary: 'Sanitation Department',
    secondary: 'Municipal Corporation',
    emergency: 'Health Department (if health hazard)'
  },
  streetlights: {
    primary: 'Electrical Department',
    secondary: 'Municipal Corporation',
    emergency: 'Police (if safety concern)'
  },
  waterleaks: {
    primary: 'Water Supply Department',
    secondary: 'Municipal Corporation',
    emergency: 'Fire Department (if major leak)'
  },
  trafficissues: {
    primary: 'Traffic Police',
    secondary: 'Transport Department',
    emergency: 'Emergency Services'
  },
  publicsafety: {
    primary: 'Police Department',
    secondary: 'Municipal Corporation',
    emergency: 'Emergency Services'
  }
};

export const calculateComprehensivePriority = async (issue) => {
  const results = {
    aiAnalysis: null,
    locationAnalysis: null,
    socialAnalysis: null,
    finalPriority: 'medium',
    priorityScore: 2,
    governmentRouting: null,
    recommendations: [],
    detailedAnalysis: ''
  };

  try {
    // 1. AI Analysis
    if (issue.image && issue.category) {
      results.aiAnalysis = await analyzeImageForPriority(issue.image, issue.category);
      
      const timeAdjustment = getTimeBasedPriority(issue.category);
      if (timeAdjustment.adjustment !== 'none') {
        results.aiAnalysis.finalPriority = adjustPriority(
          results.aiAnalysis.priority, 
          issue.category, 
          timeAdjustment
        );
        results.aiAnalysis.timeAdjustment = timeAdjustment;
      } else {
        results.aiAnalysis.finalPriority = results.aiAnalysis.priority;
      }
    }

    // 2. Location Analysis
    if (issue.coordinates) {
      results.locationAnalysis = await calculateLocationPriority(issue.coordinates);
    }

    // 3. Social Engagement Analysis
    if (issue.socialMetrics) {
      results.socialAnalysis = calculateEngagementScore(issue);
    }

    // Calculate integrated priority score
    let baseScore = 2; // Default Medium
    let multiplier = 1.0;

    if (results.aiAnalysis) {
      baseScore = PRIORITY_VALUES[results.aiAnalysis.finalPriority] || 2;
    }

    if (results.locationAnalysis) {
      // Multiply based on infrastructure / density
      multiplier *= results.locationAnalysis.score;
    }

    if (results.socialAnalysis) {
      const socialMultiplier = getCommunityImpactMultiplier(
        results.socialAnalysis, 
        results.locationAnalysis ? results.locationAnalysis.score : 1.0
      );
      multiplier *= socialMultiplier;
    }

    // Weighted final priority
    const finalScore = Math.min(4, Math.max(1, Math.round(baseScore * multiplier)));
    results.priorityScore = finalScore;
    results.finalPriority = VALUE_TO_PRIORITY[finalScore];

    // Government department routing
    const cleanCat = (issue.category || 'Other').toLowerCase().replace(/[^a-z]/g, '');
    results.governmentRouting = GOVERNMENT_DEPARTMENTS[cleanCat] || {
      primary: 'Municipal Corporation Office',
      secondary: 'District Collectorate',
      emergency: 'Local Authorities Helpline'
    };

    // Generate actionable recommendations
    const recommendations = [];
    if (results.finalPriority === 'critical') {
      recommendations.push('🚨 Critical priority: Immediate dispatch of field response unit');
      recommendations.push(`📞 Alert sent to emergency contacts: ${results.governmentRouting.emergency}`);
    } else if (results.finalPriority === 'high') {
      recommendations.push('⚡ High priority: Resolve within 24-48 hours');
      recommendations.push(`📋 Auto-routed to ${results.governmentRouting.primary}`);
    } else {
      recommendations.push(`📝 Routed to standard queue at ${results.governmentRouting.primary}`);
    }

    if (results.locationAnalysis?.factors?.some(f => f.type === 'critical_infrastructure')) {
      recommendations.push('🏥 Safety warning: Near essential infrastructure (hospitals/schools)');
    }

    results.recommendations = recommendations;

    // Detailed explanation string
    let detailed = `Issue resolved to ${results.finalPriority.toUpperCase()} priority (Score: ${finalScore}). `;
    if (results.aiAnalysis) {
      detailed += `AI Model assessed base severity as ${results.aiAnalysis.severityLevel.toUpperCase()} with ${Math.round(results.aiAnalysis.confidence * 100)}% confidence. `;
    }
    if (results.locationAnalysis) {
      detailed += `Location multiplier of ${results.locationAnalysis.score.toFixed(2)}x applied due to nearby facilities and population density. `;
    }
    results.detailedAnalysis = detailed;

    return results;

  } catch (error) {
    console.error('Error calculating comprehensive priority:', error);
    return results;
  }
};

export const getQuickPriorityAssessment = (category, description, imageAvailable) => {
  let score = 2; // Medium
  const text = (description || '').toLowerCase() + ' ' + (category || '').toLowerCase();
  
  if (text.includes('urgent') || text.includes('hazard') || text.includes('danger') || text.includes('accident')) {
    score = 3; // High
  }
  if (text.includes('emergency') || text.includes('critical') || text.includes('blocking main road')) {
    score = 4; // Critical
  }
  
  return VALUE_TO_PRIORITY[score];
};
