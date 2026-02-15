"""
Enhanced Scam Detection Module for TechBridge
Uses pattern matching, heuristics, and scoring to detect potential scams
No external APIs required - completely free to use
"""

import re
from typing import Dict, List, Tuple, Any
from dataclasses import dataclass
from enum import Enum


class RiskLevel(Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


@dataclass
class ScamAnalysisResult:
    is_likely_scam: bool
    risk_score: float  # 0.0 to 1.0
    risk_level: RiskLevel
    concerns: List[str]
    safety_tips: List[str]
    detected_patterns: List[str]
    explanation: str


class ScamDetector:
    """
    Advanced scam detection using pattern matching and heuristics
    Designed to catch common scams targeting older adults
    """

    # Urgency phrases that scammers use
    URGENCY_PATTERNS = [
        (r'\bact\s+(now|immediately|fast|quickly)\b', 'Creates false urgency'),
        (r'\b(urgent|immediate|emergency)\s+(action|attention|response)\b', 'Uses urgent language'),
        (r'\blimited\s+time\b', 'Creates artificial time pressure'),
        (r'\b(expires?|deadline)\s+(today|soon|immediately)\b', 'Artificial deadline'),
        (r'\bdon\'?t\s+(wait|delay|miss)\b', 'Pressure to act quickly'),
        (r'\blast\s+chance\b', 'False scarcity'),
        (r'\bonly\s+\d+\s+(left|remaining|available)\b', 'Artificial scarcity'),
        (r'\b(hurry|rush)\b', 'Rushing tactics'),
    ]

    # Threat patterns
    THREAT_PATTERNS = [
        (r'\b(suspend|close|terminate|cancel)\s+(your\s+)?(account|access)\b', 'Threatens account suspension'),
        (r'\blegal\s+action\b', 'Threatens legal action'),
        (r'\b(arrest|warrant|police|jail)\b', 'Uses fear of law enforcement'),
        (r'\b(irs|tax)\s+(audit|investigation|fraud)\b', 'IRS/Tax scam indicators'),
        (r'\bsocial\s+security\s+(suspended|compromised|fraud)\b', 'Social Security scam'),
        (r'\b(virus|infected|hacked|compromised)\b', 'Tech support scam indicators'),
        (r'\byour\s+(computer|device)\s+(has|is)\b', 'Tech support scam pattern'),
    ]

    # Financial red flags
    FINANCIAL_PATTERNS = [
        (r'\b(wire|transfer)\s+money\b', 'Requests wire transfer'),
        (r'\bgift\s+card', 'Requests gift card payment'),
        (r'\bbitcoin|crypto(currency)?\b', 'Requests cryptocurrency'),
        (r'\bbank\s+(account|details|information)\b', 'Requests bank information'),
        (r'\b(ssn|social\s+security\s+number)\b', 'Requests SSN'),
        (r'\b(credit\s+card|debit\s+card)\s+(number|info|details)\b', 'Requests card details'),
        (r'\bverify\s+(your\s+)?(payment|billing|account)\b', 'Verification scam'),
        (r'\b(prize|lottery|winner|won|winning)\b', 'Lottery/prize scam'),
        (r'\binheritance\b', 'Inheritance scam'),
        (r'\b(refund|rebate|cashback)\b', 'Refund scam indicators'),
    ]

    # Impersonation patterns
    IMPERSONATION_PATTERNS = [
        (r'\b(amazon|apple|microsoft|google|facebook|netflix)\s+(support|security|team)\b', 'Impersonates major company'),
        (r'\bfrom\s+(the\s+)?(irs|fbi|cia|dea|police)\b', 'Impersonates government agency'),
        (r'\bsocial\s+security\s+(administration|office)\b', 'Impersonates SSA'),
        (r'\btech(nical)?\s+support\b', 'Possible tech support scam'),
        (r'\bcustomer\s+(service|support)\b', 'May be impersonating support'),
    ]

    # Suspicious links and contact methods
    LINK_PATTERNS = [
        (r'https?://[^\s]+\.(tk|ml|ga|cf|gq)\b', 'Suspicious free domain'),
        (r'https?://\d+\.\d+\.\d+\.\d+', 'IP address instead of domain'),
        (r'bit\.ly|tinyurl|goo\.gl|t\.co', 'Shortened URL (could hide destination)'),
        (r'click\s+(here|this|below|the\s+link)', 'Generic click bait'),
        (r'call\s+(this\s+number|us\s+at|now)\s*:?\s*\d', 'Suspicious callback request'),
    ]

    # Grammar and formatting red flags
    GRAMMAR_PATTERNS = [
        (r'[A-Z]{5,}', 'Excessive capitals (shouting)'),
        (r'!{2,}', 'Multiple exclamation marks'),
        (r'\$\$+', 'Multiple dollar signs'),
        (r'dear\s+(customer|user|member|sir|madam|valued)\b', 'Generic greeting'),
        (r'kindly\s+(click|verify|confirm|provide)', 'Suspicious "kindly" usage'),
    ]

    # Emotional manipulation
    EMOTIONAL_PATTERNS = [
        (r'\b(congratulations?|congrats)\b', 'False congratulations'),
        (r'\bspecially?\s+selected\b', 'False personalization'),
        (r'\b(exclusive|vip|special)\s+(offer|access|member)\b', 'False exclusivity'),
        (r'\bfree\s+(gift|money|iphone|vacation)\b', 'Too good to be true offer'),
        (r'\b100%\s+(free|guaranteed|safe)\b', 'Unrealistic guarantee'),
    ]

    # Phishing indicators
    PHISHING_PATTERNS = [
        (r'(confirm|verify|update)\s+(your\s+)?(identity|information|details)', 'Phishing request'),
        (r'(password|login|credential)\s+(expired?|reset|update)', 'Credential phishing'),
        (r'unusual\s+(activity|sign.?in|login)', 'Fake security alert'),
        (r'someone\s+(tried|attempted)\s+to\s+(access|sign|log)', 'Fake security alert'),
    ]

    # Known scam phrases
    KNOWN_SCAM_PHRASES = [
        (r'nigerian\s+prince', 'Classic Nigerian prince scam'),
        (r'i\s+am\s+(a\s+)?prince', 'Royalty scam'),
        (r'million\s+(dollars?|usd|pounds?)', 'Large sum scam'),
        (r'next\s+of\s+kin', 'Inheritance scam phrase'),
        (r'business\s+proposal', 'Business proposal scam'),
        (r'your\s+email\s+(was|has\s+been)\s+selected', 'Random selection scam'),
        (r'dear\s+friend', 'Overly familiar greeting'),
    ]

    def __init__(self):
        """Initialize the scam detector with compiled patterns"""
        self.all_patterns = {
            'urgency': self.URGENCY_PATTERNS,
            'threats': self.THREAT_PATTERNS,
            'financial': self.FINANCIAL_PATTERNS,
            'impersonation': self.IMPERSONATION_PATTERNS,
            'links': self.LINK_PATTERNS,
            'grammar': self.GRAMMAR_PATTERNS,
            'emotional': self.EMOTIONAL_PATTERNS,
            'phishing': self.PHISHING_PATTERNS,
            'known_scams': self.KNOWN_SCAM_PHRASES,
        }

        # Weights for different pattern categories
        self.category_weights = {
            'urgency': 0.15,
            'threats': 0.20,
            'financial': 0.25,
            'impersonation': 0.15,
            'links': 0.10,
            'grammar': 0.05,
            'emotional': 0.10,
            'phishing': 0.20,
            'known_scams': 0.30,
        }

    def analyze(self, content: str) -> ScamAnalysisResult:
        """
        Analyze content for scam indicators

        Args:
            content: The text content to analyze (email, message, etc.)

        Returns:
            ScamAnalysisResult with detailed analysis
        """
        content_lower = content.lower()
        detected_patterns = []
        concerns = []
        category_scores = {}

        # Check each category of patterns
        for category, patterns in self.all_patterns.items():
            matches = 0
            for pattern, description in patterns:
                if re.search(pattern, content_lower, re.IGNORECASE):
                    matches += 1
                    detected_patterns.append(f"{category}: {description}")
                    if description not in concerns:
                        concerns.append(description)

            # Calculate category score (0 to 1)
            max_matches = min(len(patterns), 3)  # Cap at 3 matches per category
            category_scores[category] = min(matches / max_matches, 1.0) if max_matches > 0 else 0

        # Calculate weighted risk score
        risk_score = sum(
            category_scores.get(cat, 0) * weight
            for cat, weight in self.category_weights.items()
        )

        # Normalize to 0-1 range
        risk_score = min(risk_score * 1.5, 1.0)  # Scale up slightly

        # Determine risk level
        if risk_score >= 0.7:
            risk_level = RiskLevel.CRITICAL
        elif risk_score >= 0.5:
            risk_level = RiskLevel.HIGH
        elif risk_score >= 0.3:
            risk_level = RiskLevel.MEDIUM
        else:
            risk_level = RiskLevel.LOW

        # Determine if likely scam
        is_likely_scam = risk_score >= 0.4 or len(concerns) >= 3

        # Generate safety tips based on findings
        safety_tips = self._generate_safety_tips(category_scores, is_likely_scam)

        # Generate explanation
        explanation = self._generate_explanation(
            is_likely_scam, risk_level, concerns, category_scores
        )

        return ScamAnalysisResult(
            is_likely_scam=is_likely_scam,
            risk_score=round(risk_score, 2),
            risk_level=risk_level,
            concerns=concerns[:10],  # Limit to top 10 concerns
            safety_tips=safety_tips,
            detected_patterns=detected_patterns,
            explanation=explanation
        )

    def _generate_safety_tips(self, category_scores: Dict[str, float],
                              is_likely_scam: bool) -> List[str]:
        """Generate relevant safety tips based on detected patterns"""
        tips = []

        if is_likely_scam:
            tips.append("Do NOT click any links or call any phone numbers in this message")
            tips.append("Do NOT provide any personal information or payment")

        if category_scores.get('financial', 0) > 0:
            tips.append("Never send money via gift cards, wire transfer, or cryptocurrency to strangers")
            tips.append("Legitimate companies won't ask for payment via unusual methods")

        if category_scores.get('impersonation', 0) > 0:
            tips.append("Contact the company directly using their official website, not numbers in the message")
            tips.append("Government agencies typically contact you by mail, not email or phone first")

        if category_scores.get('urgency', 0) > 0:
            tips.append("Scammers create urgency to prevent you from thinking clearly - take your time")
            tips.append("Legitimate organizations give you time to make decisions")

        if category_scores.get('threats', 0) > 0:
            tips.append("Real government agencies don't threaten arrest via email or phone")
            tips.append("If concerned, hang up and call the agency's official number")

        if category_scores.get('phishing', 0) > 0:
            tips.append("Never enter passwords or personal info through email links")
            tips.append("Go directly to the website by typing the address in your browser")

        if category_scores.get('links', 0) > 0:
            tips.append("Hover over links to see where they really go before clicking")
            tips.append("Shortened URLs can hide malicious destinations")

        # Always include general tips
        if not tips:
            tips.append("When in doubt, ask a trusted friend or family member for a second opinion")
            tips.append("You can always verify by contacting the organization directly")

        return tips[:6]  # Limit to 6 tips

    def _generate_explanation(self, is_likely_scam: bool, risk_level: RiskLevel,
                             concerns: List[str], category_scores: Dict[str, float]) -> str:
        """Generate a human-readable explanation of the analysis"""
        if not concerns:
            return "This message doesn't show obvious signs of being a scam. However, always be cautious with unexpected messages."

        if is_likely_scam:
            top_categories = sorted(
                category_scores.items(),
                key=lambda x: x[1],
                reverse=True
            )[:3]

            category_names = {
                'urgency': 'urgency tactics',
                'threats': 'threatening language',
                'financial': 'suspicious financial requests',
                'impersonation': 'impersonation attempts',
                'links': 'suspicious links',
                'grammar': 'poor grammar/formatting',
                'emotional': 'emotional manipulation',
                'phishing': 'phishing techniques',
                'known_scams': 'known scam patterns',
            }

            found = [category_names.get(cat, cat) for cat, score in top_categories if score > 0]

            if found:
                return f"This message shows signs of a potential scam, including {', '.join(found)}. I recommend being very careful and not responding to this message."
            else:
                return "This message has several characteristics commonly found in scam messages. Please be cautious."
        else:
            return f"This message has some characteristics ({len(concerns)}) that are sometimes seen in scams, but it may be legitimate. Review the concerns listed and use your judgment."

    def get_quick_verdict(self, content: str) -> Tuple[bool, str]:
        """
        Get a quick yes/no verdict with brief explanation

        Returns:
            Tuple of (is_scam, brief_explanation)
        """
        result = self.analyze(content)

        if result.risk_level == RiskLevel.CRITICAL:
            return True, "This is very likely a scam. Do not respond or click any links."
        elif result.risk_level == RiskLevel.HIGH:
            return True, "This message has many scam warning signs. Be very careful."
        elif result.risk_level == RiskLevel.MEDIUM:
            return False, "This message has some suspicious elements. Verify before taking action."
        else:
            return False, "This message appears to be safe, but always stay cautious."


# Singleton instance for easy import
scam_detector = ScamDetector()


def analyze_for_scam(content: str) -> Dict[str, Any]:
    """
    Convenience function to analyze content and return dict result

    Args:
        content: Text to analyze

    Returns:
        Dictionary with analysis results
    """
    result = scam_detector.analyze(content)
    return {
        'isLikelyScam': result.is_likely_scam,
        'riskScore': result.risk_score,
        'riskLevel': result.risk_level.value,
        'concerns': result.concerns,
        'safetyTips': result.safety_tips,
        'detectedPatterns': result.detected_patterns,
        'explanation': result.explanation,
    }
