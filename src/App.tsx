/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useFootprintScan } from './hooks/useFootprintScan';
import { 
  Fingerprint, 
  Search, 
  Shield, 
  Zap, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldAlert, 
  Eye, 
  Lock, 
  Globe, 
  Database, 
  ChevronDown, 
  ChevronUp, 
  Download, 
  ArrowRight,
  Menu,
  X,
  Twitter,
  Github,
  Mail,
  Phone,
  User,
  ExternalLink,
  Info
} from 'lucide-react';

// Human-friendly file description:
// This file contains the main React application for the OpenPrint
// dashboard. It renders the UI, maps backend scan results into
// human-readable cards, and provides light client-side interactions
// (tabbing, small animations, and simulated removal flows). The
// comments and messages here use everyday language to make the code
// easier to read and maintain by future contributors.
// --- Types & Constants ---

type Severity = 'Critical' | 'High' | 'Medium' | 'Low';
type FindingStatus = 'exposed' | 'removing' | 'removed';

interface Finding {
  id: string;
  source: string;
  date: string;
  severity: Severity;
  dataTypes: string[];
  remediation: string;
  details?: string;
  proof?: string;
  status?: FindingStatus;
  url?: string;
}

interface ScanResults {
  score: number;
  breaches: Finding[];
  social: Finding[];
  holehe: Finding[];
  harvester: Finding[];
  github: Finding[];
  maigret: Finding[];
  h8mail: Finding[];
  phoneinfoga: Finding[];
  public: Finding[];
  darkWeb: Finding[];
  methodology: string;
}

type AppTab = 'all' | 'breaches' | 'social' | 'holehe' | 'harvester' | 'github' | 'maigret' | 'h8mail' | 'phoneinfoga' | 'public' | 'darkWeb' | 'removals';

interface ExposureReportItem {
  label: string;
  count: number;
  tone: 'primary' | 'warning' | 'critical' | 'muted';
  description: string;
}

interface ExposureReport {
  summary: string;
  totalFindings: number;
  breakdown: ExposureReportItem[];
  succeededSources: string[];
  failedSources: string[];
  recommendations: string[];
}

const SEVERITY_COLORS: Record<Severity, string> = {
  Critical: 'text-critical border-critical/30 bg-critical/10',
  High: 'text-warning border-warning/30 bg-warning/10',
  Medium: 'text-yellow-400 border-yellow-400/30 bg-yellow-400/10',
  Low: 'text-primary border-primary/30 bg-primary/10',
};

function buildExposureReport(results: ScanResults | null, sourceStatuses: Record<string, 'success' | 'error' | 'timeout'>): ExposureReport {
  const breaches = results?.breaches.length ?? 0;
  const social = results?.social.length ?? 0;
  const publicProfiles = (results?.public.length ?? 0) + (results?.maigret.length ?? 0);
  const credentials = (results?.holehe.length ?? 0) + (results?.h8mail.length ?? 0);
  const webMentions = results?.harvester.length ?? 0;
  const github = results?.github.length ?? 0;
  const phoneIntel = results?.phoneinfoga.length ?? 0;

  const totalFindings = breaches + social + publicProfiles + credentials + webMentions + github + phoneIntel + (results?.darkWeb.length ?? 0);
  const categories: ExposureReportItem[] = [
    {
      label: 'Breaches',
      count: breaches,
      tone: breaches > 0 ? 'critical' : 'muted',
      description: 'Confirmed breach-directory and leak database hits.',
    },
    {
      label: 'Social Mentions',
      count: social,
      tone: social > 0 ? 'warning' : 'muted',
      description: 'Public mentions and indexed search results.',
    },
    {
      label: 'Public Profiles',
      count: publicProfiles,
      tone: publicProfiles > 0 ? 'primary' : 'muted',
      description: 'Sherlock and Maigret profile discoveries.',
    },
    {
      label: 'Credential Exposure',
      count: credentials,
      tone: credentials > 0 ? 'warning' : 'muted',
      description: 'Holehe and h8mail results related to account exposure.',
    },
    {
      label: 'Web Mentions',
      count: webMentions,
      tone: webMentions > 0 ? 'primary' : 'muted',
      description: 'Harvester results from public web sources.',
    },
    {
      label: 'GitHub Exposure',
      count: github,
      tone: github > 0 ? 'primary' : 'muted',
      description: 'Public commits and GitHub profiles tied to the target.',
    },
    {
      label: 'Phone Intelligence',
      count: phoneIntel,
      tone: phoneIntel > 0 ? 'warning' : 'muted',
      description: 'PhoneInfoga enrichment and carrier metadata.',
    },
  ];

  const succeededSources = Object.entries(sourceStatuses)
    .filter(([, status]) => status === 'success')
    .map(([name]) => name);

  const failedSources = Object.entries(sourceStatuses)
    .filter(([, status]) => status !== 'success')
    .map(([name]) => name);

  const recommendations: string[] = [];
  if (breaches > 0 || credentials > 0) {
    recommendations.push('Change reused passwords immediately and enable multi-factor authentication on every important account.');
  }
  if (social > 0 || publicProfiles > 0) {
    recommendations.push('Reduce public profile visibility and remove unnecessary personal details from indexed pages.');
  }
  if (github > 0) {
    recommendations.push('Review public repositories and commit history for leaked secrets or personal metadata.');
  }
  if (phoneIntel > 0) {
    recommendations.push('Verify public phone-number exposure and tighten caller-ID, carrier, and profile lookups.');
  }
  if (failedSources.length > 0) {
    recommendations.push('Rerun the scan in Slow Search mode if you want longer tool timeouts and deeper coverage.');
  }

  if (recommendations.length === 0) {
    recommendations.push('No high-confidence exposure was returned. Recheck with Slow Search if you want broader coverage.');
  }

  return {
    summary: totalFindings > 0
      ? `The scan returned ${totalFindings} findings across ${categories.filter((item) => item.count > 0).length} categories.`
      : 'The scan completed without confirmed findings from the configured sources.',
    totalFindings,
    breakdown: categories,
    succeededSources,
    failedSources,
    recommendations,
  };
}

// --- Components ---

const Typewriter = ({ strings }: { strings: string[] }) => {
  const [currentStringIndex, setCurrentStringIndex] = useState(0);
  const [currentText, setCurrentText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [typingSpeed, setTypingSpeed] = useState(100);

  useEffect(() => {
    const handleType = () => {
      const fullText = strings[currentStringIndex];
      
      if (isDeleting) {
        setCurrentText(fullText.substring(0, currentText.length - 1));
        setTypingSpeed(50);
      } else {
        setCurrentText(fullText.substring(0, currentText.length + 1));
        setTypingSpeed(100);
      }

      if (!isDeleting && currentText === fullText) {
        setTimeout(() => setIsDeleting(true), 2000);
      } else if (isDeleting && currentText === '') {
        setIsDeleting(false);
        setCurrentStringIndex((prev) => (prev + 1) % strings.length);
      }
    };

    const timer = setTimeout(handleType, typingSpeed);
    return () => clearTimeout(timer);
  }, [currentText, isDeleting, currentStringIndex, strings, typingSpeed]);

  return <span className="text-primary mono">{currentText}<span className="animate-pulse">|</span></span>;
};

const CountUp = ({ end, duration = 2 }: { end: number, duration?: number }) => {
  const [count, setCount] = useState(0);
  const countRef = useRef(0);
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    const animate = (timestamp: number) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const progress = Math.min((timestamp - startTimeRef.current) / (duration * 1000), 1);
      const currentCount = Math.floor(progress * end);
      
      if (currentCount !== countRef.current) {
        countRef.current = currentCount;
        setCount(currentCount);
      }
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    requestAnimationFrame(animate);
  }, [end, duration]);

  return <>{count}</>;
};

const RiskGauge = ({ score }: { score: number }) => {
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  
  const getColor = (s: number) => {
    if (s < 30) return '#00e5a0'; // green
    if (s < 60) return '#facc15'; // yellow
    if (s < 80) return '#ff6b35'; // orange
    return '#ff2d55'; // red
  };

  return (
    <div className="relative flex items-center justify-center w-48 h-48">
      <svg className="w-full h-full radial-gauge" viewBox="0 0 200 200">
        {/* Background circle */}
        <circle
          cx="100"
          cy="100"
          r={radius}
          fill="transparent"
          stroke="rgba(255,255,255,0.05)"
          strokeWidth="12"
        />
        {/* Progress circle */}
        <circle
          className="radial-gauge-circle"
          cx="100"
          cy="100"
          r={radius}
          fill="transparent"
          stroke={getColor(score)}
          strokeWidth="12"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-5xl font-bold mono"><CountUp end={score} /></span>
        <span className="text-xs uppercase tracking-widest opacity-60 mt-1">Risk Score</span>
      </div>
    </div>
  );
};

const FindingCard = ({ finding, index, onRemove }: { finding: Finding, index: number, onRemove?: (id: string) => void, key?: React.Key }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="glass-teal rounded-xl overflow-hidden mb-4 group"
    >
      <div 
        className="p-4 cursor-pointer flex items-center justify-between"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-4">
          <div className={`w-2 h-12 rounded-full ${finding.severity === 'Critical' ? 'bg-critical' : finding.severity === 'High' ? 'bg-warning' : 'bg-primary'}`}></div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h4 className="font-bold text-lg">{finding.source}</h4>
              <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border ${SEVERITY_COLORS[finding.severity]}`}>
                {finding.severity}
              </span>
              {finding.status === 'removed' && (
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border border-primary/30 bg-primary/10 text-primary flex items-center gap-1">
                  <CheckCircle2 className="w-2 h-2" /> Removed
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {finding.dataTypes.map(type => (
                <span key={type} className="text-[10px] mono bg-white/5 px-2 py-0.5 rounded text-white/60">
                  {type}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-xs text-white/40 mono hidden sm:block">{finding.date}</span>
          {isOpen ? <ChevronUp className="text-primary" /> : <ChevronDown className="text-white/40 group-hover:text-primary transition-colors" />}
        </div>
      </div>
      
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="p-4 pt-0 border-t border-white/5 mt-2">
              <div className="bg-primary/5 p-4 rounded-lg border border-primary/10 mt-4">
                <h5 className="text-primary text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-2">
                  <Shield className="w-3 h-3" /> Actionable Remediation
                </h5>
                <p className="text-sm text-white/80 leading-relaxed mb-4">
                  {finding.remediation}
                </p>

                {finding.proof && (
                  <div className="mb-4 rounded-lg border border-white/10 bg-black/20 p-3">
                    <div className="text-[10px] uppercase tracking-[0.35em] text-white/40 mb-1">Evidence</div>
                    <p className="text-xs text-white/70 leading-relaxed break-words">
                      {finding.proof}
                    </p>
                  </div>
                )}
                
                <div className="flex flex-wrap gap-3">
                  {finding.url && (
                    <a 
                      href={finding.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <ExternalLink className="w-3 h-3" /> View Proof
                    </a>
                  )}
                  
                {finding.status === 'exposed' && onRemove && (
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemove(finding.id);
                      }}
                      className="btn-primary py-2 px-4 text-xs flex items-center gap-2"
                    >
                      <Zap className="w-3 h-3" /> Initiate Remediation
                    </button>
                  )}
                </div>
                
                {finding.status === 'removing' && (
                  <div className="flex items-center gap-3 text-primary text-xs font-bold animate-pulse">
                    <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                    Preparing opt-out request...
                  </div>
                )}
                
                {finding.status === 'removed' && (
                  <div className="flex items-center gap-2 text-primary text-xs font-bold">
                    <CheckCircle2 className="w-4 h-4" /> Remediation Guide Ready
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const ResultSection = ({
  title,
  items,
  emptyMessage,
  onRemove,
}: {
  title: string;
  items: Finding[];
  emptyMessage: string;
  onRemove?: (id: string) => void;
}) => (
  <div className="space-y-3 mb-8">
    <div className="flex items-center justify-between">
      <h3 className="text-xl font-bold">{title}</h3>
      <span className="text-xs uppercase tracking-widest text-white/40 mono">{items.length} items</span>
    </div>
    {items.length > 0 ? (
      items.map((finding, index) => <FindingCard key={finding.id} finding={finding} index={index} onRemove={onRemove} />)
    ) : (
      <div className="glass rounded-2xl border border-white/10 p-6 text-sm text-white/40">
        {emptyMessage}
      </div>
    )}
  </div>
);

// --- Main App ---

export default function App() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState<'email' | 'phone' | 'name'>('email');
  const [scanMode, setScanMode] = useState<'fast' | 'slow'>('fast');
  const [scanProgress, setScanProgress] = useState(0);
  const [scanMessage, setScanMessage] = useState('');
  const [results, setResults] = useState<ScanResults | null>(null);
  const [activeTab, setActiveTab] = useState<AppTab>('all');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const { isScanning, breachData, searchData, sherlockData, holeheData, harvesterData, githubData, maigretData, h8mailData, phoneinfogaData, error, hasScanned, sourceStatuses, scan } = useFootprintScan(searchQuery, searchType, scanMode);

  const dashboardRef = useRef<HTMLDivElement>(null);

  const handleRemove = (id: string) => {
    if (!results) return;

    const updateStatus = (findings: Finding[]) => 
      findings.map(f => f.id === id ? { ...f, status: 'removing' as FindingStatus } : f);

    setResults({
      ...results,
      breaches: updateStatus(results.breaches),
      social: updateStatus(results.social),
      holehe: updateStatus(results.holehe),
      harvester: updateStatus(results.harvester),
      github: updateStatus(results.github),
      maigret: updateStatus(results.maigret),
      h8mail: updateStatus(results.h8mail),
      phoneinfoga: updateStatus(results.phoneinfoga),
      public: updateStatus(results.public),
      darkWeb: updateStatus(results.darkWeb),
    });

    // Simulate removal process
    setTimeout(() => {
      setResults(prev => {
        if (!prev) return null;
        const finalizeStatus = (findings: Finding[]) => 
          findings.map(f => f.id === id ? { ...f, status: 'removed' as FindingStatus } : f);
        
        return {
          ...prev,
          breaches: finalizeStatus(prev.breaches),
          social: finalizeStatus(prev.social),
          holehe: finalizeStatus(prev.holehe),
          harvester: finalizeStatus(prev.harvester),
          github: finalizeStatus(prev.github),
          maigret: finalizeStatus(prev.maigret),
          h8mail: finalizeStatus(prev.h8mail),
          phoneinfoga: finalizeStatus(prev.phoneinfoga),
          public: finalizeStatus(prev.public),
          darkWeb: finalizeStatus(prev.darkWeb),
        };
      });
    }, 3000);
  };

  const removedCount = useMemo(() => {
    if (!results) return 0;
    return [
      ...results.breaches,
      ...results.social,
      ...results.holehe,
      ...results.harvester,
      ...results.github,
      ...results.maigret,
      ...results.h8mail,
      ...results.phoneinfoga,
      ...results.public,
      ...results.darkWeb
    ].filter(f => f.status === 'removed').length;
  }, [results]);

  const removingCount = useMemo(() => {
    if (!results) return 0;
    return [
      ...results.breaches,
      ...results.social,
      ...results.holehe,
      ...results.harvester,
      ...results.github,
      ...results.maigret,
      ...results.h8mail,
      ...results.phoneinfoga,
      ...results.public,
      ...results.darkWeb
    ].filter(f => f.status === 'removing').length;
  }, [results]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!isScanning) return;

    setScanProgress(10);
    setScanMessage('Running breach and OSINT scans...');

    const progressInterval = setInterval(() => {
      setScanProgress((prev) => (prev >= 95 ? prev : prev + 5));
    }, 300);

    return () => clearInterval(progressInterval);
  }, [isScanning]);

  useEffect(() => {
    if (!hasScanned || isScanning) return;

    const mappedBreaches: Finding[] = (breachData?.breaches || []).map((breach, index) => ({
      id: `b-${index}`,
      source: breach.source || 'Unknown Source',
      date: 'Detected',
      severity: breach.hash ? 'High' : 'Medium',
      dataTypes: ['Credentials', 'Breach Record'],
      remediation: 'Change related passwords, enable MFA, and monitor linked accounts for suspicious activity.',
      details: breach.password_hint || undefined,
      proof: [breach.source, breach.sha1, breach.hash].filter(Boolean).join(' | ') || undefined,
      status: 'exposed',
      url: undefined,
    }));

    const mappedHolehe: Finding[] = [
      ...(holeheData?.registeredOn || []).map((site, index) => ({
        id: `h-reg-${index}`,
        source: site,
        date: 'Registered',
        severity: 'High' as Severity,
        dataTypes: ['Registered Account'],
        remediation: 'Review the account, change the password if needed, and enable multi-factor authentication.',
        details: 'Holehe confirmed this email is registered on the site.',
        proof: `Registered on ${site}`,
        status: 'exposed' as FindingStatus,
        url: undefined,
      })),
      ...(holeheData?.errors || []).map((site, index) => ({
        id: `h-err-${index}`,
        source: site,
        date: 'Error',
        severity: 'Low' as Severity,
        dataTypes: ['Scan Error'],
        remediation: 'The service could not fully verify this site during the scan. Try again later.',
        details: 'Holehe returned an error or rate limit for this site.',
        proof: `Holehe error on ${site}`,
        status: 'exposed' as FindingStatus,
        url: undefined,
      })),
    ];

    const mappedHarvester: Finding[] = [
      ...(harvesterData?.emails || []).map((email, index) => ({
        id: `hv-email-${index}`,
        source: email,
        date: 'Discovered',
        severity: 'High' as Severity,
        dataTypes: ['Email'],
        remediation: 'Review the account exposure and make sure the email is not reused elsewhere.',
        details: 'theHarvester found this email in public sources.',
        proof: email,
        status: 'exposed' as FindingStatus,
        url: undefined,
      })),
      ...(harvesterData?.hosts || []).map((host, index) => ({
        id: `hv-host-${index}`,
        source: host,
        date: 'Discovered',
        severity: 'Medium' as Severity,
        dataTypes: ['Host'],
        remediation: 'Inspect the host for public exposure and linked assets.',
        details: 'theHarvester found this host in public sources.',
        proof: host,
        status: 'exposed' as FindingStatus,
        url: `https://${host}`,
      })),
    ];

    const mappedGithub: Finding[] = [
      ...(githubData?.commits || []).map((commit, index) => ({
        id: `gh-commit-${index}`,
        source: commit.repository,
        date: 'Commit Found',
        severity: 'Medium' as Severity,
        dataTypes: ['Commit Message', 'Repository'],
        remediation: 'Review the commit history and remove any sensitive data from source control.',
        details: commit.message,
        proof: commit.url,
        status: 'exposed' as FindingStatus,
        url: commit.url,
      })),
      ...(githubData?.users || []).map((user, index) => ({
        id: `gh-user-${index}`,
        source: user.login,
        date: 'Account Found',
        severity: 'Low' as Severity,
        dataTypes: ['GitHub Profile', 'Avatar'],
        remediation: 'Check whether this profile should be public and review exposed metadata.',
        details: user.url,
        proof: user.url,
        status: 'exposed' as FindingStatus,
        url: user.url,
      })),
    ];

    const mappedMaigret: Finding[] = (maigretData?.results || []).map((item, index) => ({
      id: `mg-${index}`,
      source: item.sitename || 'Maigret',
      date: 'Detected',
      severity: 'Low' as Severity,
      dataTypes: ['Public Profile', 'Username'],
      remediation: 'Review the public profile and remove unnecessary identifiers or links.',
      details: item.url || item.tags.join(', ') || undefined,
      proof: item.url || (item.raw ? JSON.stringify(item.raw) : undefined),
      status: 'exposed' as FindingStatus,
      url: item.url || undefined,
    }));

    const mappedH8mail: Finding[] = (h8mailData?.findings || []).map((item, index) => ({
      id: `h8-${index}`,
      source: item.source || 'h8mail',
      date: 'Detected',
      severity: 'High' as Severity,
      dataTypes: ['Credential Exposure'],
      remediation: 'Treat this as evidence of credential exposure and reset passwords tied to the email address.',
      details: item.value,
      proof: `${item.source || 'h8mail'}: ${item.value}`,
      status: 'exposed' as FindingStatus,
      url: undefined,
    }));

    const mappedPhoneInfoga: Finding[] = (phoneinfogaData?.findings || []).map((item, index) => ({
      id: `pi-${index}`,
      source: item.section || 'PhoneInfoga',
      date: 'Detected',
      severity: 'Medium' as Severity,
      dataTypes: [item.label || 'Phone Intel'],
      remediation: 'Review the public phone-number exposure and limit the number of places where it appears.',
      details: item.value,
      proof: `${item.section || 'PhoneInfoga'} / ${item.label || 'Intel'}: ${item.value}`,
      status: 'exposed' as FindingStatus,
      url: undefined,
    }));

    const mappedSocial: Finding[] = (searchData?.results || []).map((item, index) => ({
      id: `s-${index}`,
      source: item.title,
      date: 'Indexed',
      severity: 'Medium',
      dataTypes: ['Public Mention'],
      remediation: 'Review profile visibility and remove unnecessary personal details from public pages.',
      details: item.snippet,
      proof: item.displayed_link || item.link,
      status: 'exposed',
      url: item.link,
    }));

    const mappedPublic: Finding[] = (sherlockData?.results || []).map((item, index) => ({
      id: `p-${index}`,
      source: `${item.platform} profile discovered`,
      date: 'Detected',
      severity: 'Low',
      dataTypes: ['Username', 'Public Profile URL'],
      remediation: 'If this profile is not yours, report impersonation. If it is yours, tighten privacy controls.',
      proof: item.url,
      status: 'exposed',
      url: item.url,
    }));

    const score = Math.min(100, Math.max(0, 20 + (mappedBreaches.length + mappedSocial.length + mappedPublic.length + mappedHolehe.length + mappedHarvester.length + mappedGithub.length + mappedMaigret.length + mappedH8mail.length + mappedPhoneInfoga.length) * 5));

    setResults({
      score,
      breaches: mappedBreaches,
      social: mappedSocial,
      holehe: mappedHolehe,
      harvester: mappedHarvester,
      github: mappedGithub,
      maigret: mappedMaigret,
      h8mail: mappedH8mail,
      phoneinfoga: mappedPhoneInfoga,
      public: mappedPublic,
      darkWeb: [],
      methodology: `Report compiled from backend OSINT sources and helper CLI tools. ${scanMode === 'fast' ? 'Fast mode uses shorter timeouts for quicker, partial results.' : 'Slow mode uses longer timeouts for deeper coverage.'}`,
    });

    setScanProgress(100);
    setScanMessage(error ? 'Analysis complete with partial source failures.' : 'Analysis complete. Loading dashboard...');
    dashboardRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [hasScanned, isScanning, error, breachData, searchData, sherlockData, holeheData, harvesterData, githubData, maigretData, h8mailData, phoneinfogaData, scanMode]);

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery) return;

    setResults(null);

    setScanProgress(0);
    await scan();
  };

  const exposureReport = useMemo(() => buildExposureReport(results, sourceStatuses), [results, sourceStatuses]);
  const estimatedScanTime = scanMode === 'fast' ? '~1 minute' : '~5 minutes';

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-bg-dark selection:bg-primary selection:text-black relative">
      {/* Background Effects */}
      <div className="fixed inset-0 bg-grid pointer-events-none z-0"></div>
      <div className="fixed inset-0 bg-scanlines pointer-events-none z-50 opacity-20"></div>
      <div className="scanline"></div>

      {/* Navbar */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-bg-dark/90 backdrop-blur-md border-b border-white/10 py-3' : 'bg-transparent py-6'}`}>
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <Fingerprint className="text-primary w-8 h-8" />
            <span className="text-2xl font-bold tracking-tighter text-white">Open<span className="text-primary">Print</span></span>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {['How It Works', 'Features'].map(item => (
              <button 
                key={item} 
                onClick={() => scrollToSection(item.toLowerCase().replace(/\s+/g, '-'))}
                className="text-sm font-medium text-white/70 hover:text-primary transition-colors"
              >
                {item}
              </button>
            ))}
            <button 
              onClick={() => scrollToSection('hero')}
              className="btn-primary text-sm py-2 animate-pulse"
            >
              Scan My Exposure →
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <button className="md:hidden text-white" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-bg-dark border-b border-white/10 overflow-hidden"
            >
              <div className="px-6 py-8 flex flex-col gap-6">
                {['How It Works', 'Features'].map(item => (
                  <button 
                    key={item} 
                    onClick={() => scrollToSection(item.toLowerCase().replace(/\s+/g, '-'))}
                    className="text-lg font-medium text-white/70 text-left"
                  >
                    {item}
                  </button>
                ))}
                <button 
                  onClick={() => scrollToSection('hero')}
                  className="btn-primary w-full"
                >
                  Scan My Exposure →
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Hero Section */}
      <section id="hero" className="relative pt-32 pb-20 px-6 overflow-hidden min-h-screen flex flex-col justify-center">
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-block px-4 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-widest mb-6">
              Cyber Intelligence Terminal v4.2
            </span>
            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-[1.1]">
              Analyze Your <br />
              <span className="text-primary">Digital Footprint.</span>
            </h1>
            <p className="text-lg md:text-xl text-white/60 mb-12 max-w-2xl mx-auto leading-relaxed">
              An Open Source Intelligence (OSINT) framework designed to identify publicly indexed exposure, breach history, and data broker listings.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="glass-teal p-2 rounded-2xl md:rounded-full flex flex-col md:flex-row items-center gap-2 max-w-3xl mx-auto mb-8 shadow-[0_0_40px_rgba(0,229,160,0.1)]"
          >
            <div className="flex items-center w-full md:w-auto px-4 py-2">
              <select 
                value={searchType}
                onChange={(e) => setSearchType(e.target.value as 'email' | 'phone' | 'name')}
                className="bg-transparent text-white font-medium outline-none cursor-pointer border-r border-white/10 pr-4 mr-4"
              >
                <option value="email" className="bg-bg-dark">Email</option>
                <option value="phone" className="bg-bg-dark">Phone</option>
                <option value="name" className="bg-bg-dark">Full Name</option>
              </select>
              <div className="flex-1 flex items-center gap-2">
                <Search className="text-white/30 w-5 h-5" />
                <input 
                  type="text" 
                  placeholder={searchType === 'email' ? 'john.doe@gmail.com' : searchType === 'phone' ? '+1 555 012 3456' : 'John Doe, New York'}
                  className="bg-transparent w-full outline-none text-white placeholder:text-white/20 font-mono"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            <button 
              onClick={handleScan}
              className="btn-primary w-full md:w-auto whitespace-nowrap"
            >
              Analyze Now
            </button>
          </motion.div>

          <div className="mt-4 flex flex-col items-center gap-3">
            <span className="text-xs uppercase tracking-[0.35em] text-white/40">Search Mode</span>
            <div className="inline-flex rounded-full border border-white/10 bg-white/5 p-1 shadow-lg">
              <button
                type="button"
                onClick={() => setScanMode('fast')}
                className={`px-4 py-2 rounded-full text-sm font-bold transition-all ${scanMode === 'fast' ? 'bg-primary text-black' : 'text-white/60 hover:text-white'}`}
              >
                Fast Search <span className="ml-2 text-[10px] uppercase tracking-widest opacity-70">{estimatedScanTime}</span>
              </button>
              <button
                type="button"
                onClick={() => setScanMode('slow')}
                className={`px-4 py-2 rounded-full text-sm font-bold transition-all ${scanMode === 'slow' ? 'bg-primary text-black' : 'text-white/60 hover:text-white'}`}
              >
                Slow Search <span className="ml-2 text-[10px] uppercase tracking-widest opacity-70">~5 min</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-6 text-sm text-white/40 mono">
            <span className="flex items-center gap-2"><Lock className="w-4 h-4 text-primary" /> Data never stored</span>
            <span className="flex items-center gap-2"><Zap className="w-4 h-4 text-primary" /> Results in {estimatedScanTime}</span>
            <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-primary" /> 40B+ records scanned</span>
          </div>

          <div className="mt-12 text-white/30 text-xs mono">
            Currently analyzing: <Typewriter strings={['john.doe@gmail.com', '+1 555 012 3456', 'John Doe, New York']} />
          </div>
        </div>

        {/* Hero Background Elements */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[120px] pointer-events-none"></div>
      </section>

      {/* Social Proof Bar */}
      <section className="py-12 border-y border-white/5 bg-white/[0.02]">
        <div className="ticker-wrap mb-12">
          <div className="ticker">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="flex items-center gap-12 px-6">
                {['TechCrunch', 'Wired', 'Product Hunt #1', 'Forbes', 'The Verge', 'Bloomberg', 'Ars Technica'].map(brand => (
                  <span key={brand} className="text-2xl font-bold text-white/20 mono uppercase tracking-tighter italic">
                    {brand}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
          <div>
            <div className="text-4xl font-bold text-primary mb-2 mono"><CountUp end={2.4} />M+</div>
            <div className="text-sm text-white/40 uppercase tracking-widest">Scans Run</div>
          </div>
          <div>
            <div className="text-4xl font-bold text-primary mb-2 mono"><CountUp end={94} />%</div>
            <div className="text-sm text-white/40 uppercase tracking-widest">Found Exposed Data</div>
          </div>
          <div>
            <div className="text-4xl font-bold text-primary mb-2 mono"><CountUp end={180} />+</div>
            <div className="text-sm text-white/40 uppercase tracking-widest">Breach Databases</div>
          </div>
        </div>
      </section>

      {/* OSINT Methodology */}
      <section id="how-it-works" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">OSINT Methodology</h2>
            <p className="text-white/50 max-w-xl mx-auto">A systematic approach to identifying and quantifying digital exposure using legitimate, publicly accessible data vectors.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              { step: '01', title: 'Identifier Discovery', desc: 'We utilize public identifiers (Email/Phone/Name) to query verified breach indexes and OSINT databases.', icon: <Search className="w-8 h-8" /> },
              { step: '02', title: 'Cross-Correlation', desc: 'Our engine analyzes indexed social metadata, public records, and dark web archives to map your footprint.', icon: <Globe className="w-8 h-8" /> },
              { step: '03', title: 'Remediation Roadmap', desc: 'Receive a structured report with direct opt-out links and GDPR/CCPA remediation steps.', icon: <ShieldAlert className="w-8 h-8" /> }
            ].map((item, idx) => (
              <div key={idx} className="relative group">
                <div className="text-8xl font-bold text-white/[0.03] absolute -top-10 -left-4 mono group-hover:text-primary/5 transition-colors">{item.step}</div>
                <div className="relative z-10">
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform">
                    {item.icon}
                  </div>
                  <h3 className="text-2xl font-bold mb-4">{item.title}</h3>
                  <p className="text-white/50 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Scanning Animation Overlay */}
      <AnimatePresence>
        {isScanning && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-bg-dark flex items-center justify-center px-6"
          >
            <div className="max-w-md w-full text-center">
              <div className="mb-12 relative">
                <div className="w-24 h-24 border-4 border-primary/20 border-t-primary rounded-full animate-spin mx-auto"></div>
                <Fingerprint className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-primary w-10 h-10 animate-pulse" />
              </div>
              <h3 className="text-2xl font-bold mb-2 mono">Analyzing Footprint...</h3>
              <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden mb-4">
                <motion.div 
                  className="h-full bg-primary shadow-[0_0_15px_rgba(0,229,160,0.5)]"
                  initial={{ width: 0 }}
                  animate={{ width: `${scanProgress}%` }}
                />
              </div>
              <div className="flex justify-between text-xs mono text-white/40 mb-8">
                <span>PROGRESS: {Math.floor(scanProgress)}%</span>
                <span>STATUS: ACTIVE</span>
              </div>
              <div className="glass p-4 rounded-lg border-primary/20 text-left">
                <div className="flex items-center gap-2 text-primary text-xs mono mb-1">
                  <span className="w-2 h-2 bg-primary rounded-full animate-ping"></span>
                  SYSTEM_LOG
                </div>
                <p className="text-sm mono text-white/70 h-6 overflow-hidden">
                  {scanMessage}<span className="animate-pulse">_</span>
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Results Dashboard */}
      <section ref={dashboardRef} className={`py-24 px-6 transition-all duration-1000 ${results ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-20 pointer-events-none'}`}>
        <div className="max-w-6xl mx-auto">
          {results && (
            <div className="animate-flicker">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-12">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-primary/20 border border-primary/30 flex items-center justify-center text-primary text-2xl font-bold mono">
                    {searchQuery.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">{searchQuery}</h2>
                    <p className="text-white/40 text-sm mono">Last scanned: Just now • ID: OP-{Math.floor(Math.random() * 1000000)}</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button className="glass px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-white/5 transition-colors">
                    <Download className="w-4 h-4" /> Export Report
                  </button>
                  <button className="btn-primary py-2 text-sm" onClick={() => setActiveTab('removals')}>
                    Remediation Guide →
                  </button>
                </div>
              </div>

              {/* Methodology Alert */}
              <div className="mb-8 p-4 glass border-primary/20 rounded-2xl flex items-start gap-4">
                <Info className="text-primary w-6 h-6 shrink-0 mt-1" />
                <div>
                  <h4 className="text-sm font-bold text-primary uppercase tracking-wider mb-1">Analysis Methodology & Constraints</h4>
                  <p className="text-xs text-white/60 leading-relaxed italic">
                    {results.methodology}
                  </p>
                </div>
              </div>

              <div className="mb-12 glass-teal rounded-3xl p-6 md:p-8">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                  <div>
                    <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.35em] text-primary mb-2">
                      <Shield className="w-3 h-3" /> Full Exposure Report
                    </span>
                    <h3 className="text-2xl md:text-3xl font-bold">{exposureReport.summary}</h3>
                  </div>
                  <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-white/40">
                    <AlertTriangle className="w-4 h-4 text-warning" />
                    {error ? 'Partial failures detected' : 'All configured sources settled'}
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {exposureReport.breakdown.map((item) => (
                      <div key={item.label} className="glass rounded-2xl p-4 border-white/10">
                        <div className="flex items-center justify-between gap-3 mb-2">
                          <span className="text-sm font-bold">{item.label}</span>
                          <span className={`text-xs uppercase tracking-widest ${item.tone === 'critical' ? 'text-critical' : item.tone === 'warning' ? 'text-warning' : item.tone === 'primary' ? 'text-primary' : 'text-white/30'}`}>{item.count}</span>
                        </div>
                        <p className="text-xs text-white/45 leading-relaxed">{item.description}</p>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-4">
                    <div className="glass rounded-2xl p-4 border-white/10">
                      <h4 className="text-xs uppercase tracking-[0.35em] text-white/40 mb-3">Sources Succeeded</h4>
                      <div className="flex flex-wrap gap-2">
                        {exposureReport.succeededSources.length > 0 ? exposureReport.succeededSources.map((source) => (
                          <span key={source} className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold">{source}</span>
                        )) : <span className="text-sm text-white/35">No sources completed successfully yet.</span>}
                      </div>
                    </div>
                    <div className="glass rounded-2xl p-4 border-white/10">
                      <h4 className="text-xs uppercase tracking-[0.35em] text-white/40 mb-3">Sources Failed</h4>
                      <div className="flex flex-wrap gap-2">
                        {exposureReport.failedSources.length > 0 ? exposureReport.failedSources.map((source) => (
                          <span key={source} className="px-3 py-1 rounded-full bg-warning/10 text-warning text-xs font-bold">{source}</span>
                        )) : <span className="text-sm text-white/35">No source failures recorded.</span>}
                      </div>
                    </div>
                    <div className="glass rounded-2xl p-4 border-white/10">
                      <h4 className="text-xs uppercase tracking-[0.35em] text-white/40 mb-3">Recommendations</h4>
                      <ul className="space-y-2 text-sm text-white/70 leading-relaxed">
                        {exposureReport.recommendations.map((item) => (
                          <li key={item} className="flex gap-2">
                            <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
                {/* Score Column */}
                <div className="glass-teal p-8 rounded-3xl flex flex-col items-center justify-center text-center">
                  <div className="scale-90 sm:scale-100"><RiskGauge score={results.score} /></div>
                  <div className="mt-6">
                    <div className={`text-xl font-bold mb-2 ${results.score > 80 ? 'text-critical' : 'text-warning'}`}>
                      {results.score > 80 ? 'CRITICAL EXPOSURE' : 'HIGH RISK DETECTED'}
                    </div>
                    <p className="text-sm text-white/50 leading-relaxed">
                      Your personal data was found in multiple high-severity breaches and dark web forums. Immediate action is recommended.
                    </p>
                  </div>
                </div>

                {/* Stats Grid - Better mobile responsive */}
                <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                  {[
                    { label: 'Breaches Found', value: results.breaches.length, icon: <Database className="text-primary" />, color: 'primary' },
                    { label: 'GitHub Results', value: results.github.length, icon: <Github className="text-primary" />, color: 'primary' },
                    { label: 'Removals Active', value: removingCount, icon: <Zap className="text-warning" />, color: 'warning' },
                    { label: 'Holehe Results', value: results.holehe.length, icon: <Mail className="text-warning" />, color: 'warning' },
                    { label: 'Harvester Results', value: results.harvester.length, icon: <Search className="text-primary" />, color: 'primary' },
                    { label: 'Maigret Results', value: results.maigret.length, icon: <User className="text-primary" />, color: 'primary' },
                    { label: 'h8mail Results', value: results.h8mail.length, icon: <Mail className="text-warning" />, color: 'warning' },
                    { label: 'PhoneInfoga Results', value: results.phoneinfoga.length, icon: <Phone className="text-warning" />, color: 'warning' },
                    { label: 'Public Profiles', value: results.social.length + results.public.length, icon: <Globe className="text-primary" />, color: 'primary' },
                    { label: 'Dark Web Mentions', value: results.darkWeb.length, icon: <Lock className="text-critical" />, color: 'critical' }
                  ].map((stat, i) => (
                    <div key={i} className="glass p-4 sm:p-6 rounded-2xl flex flex-col justify-between group hover:border-primary/30 transition-colors">
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
                          {stat.icon}
                        </div>
                        <Info className="w-4 h-4 text-white/20" />
                      </div>
                      <div>
                        <div className="text-3xl font-bold mono mb-1">{stat.value}</div>
                        <div className="text-xs uppercase tracking-widest text-white/40">{stat.label}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tabs Section */}
              <div className="mb-8">
                <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
                  {[
                    { id: 'all', label: 'All Results', count: results.breaches.length + results.social.length + results.holehe.length + results.harvester.length + results.github.length + results.maigret.length + results.h8mail.length + results.phoneinfoga.length + results.public.length + results.darkWeb.length },
                    { id: 'breaches', label: 'Data Breaches', count: results.breaches.length },
                    { id: 'social', label: 'Social Profiles', count: results.social.length },
                    { id: 'holehe', label: 'Holehe', count: results.holehe.length },
                    { id: 'harvester', label: 'Harvester', count: results.harvester.length },
                    { id: 'github', label: 'GitHub', count: results.github.length },
                    { id: 'maigret', label: 'Maigret', count: results.maigret.length },
                    { id: 'h8mail', label: 'h8mail', count: results.h8mail.length },
                    { id: 'phoneinfoga', label: 'PhoneInfoga', count: results.phoneinfoga.length },
                    { id: 'public', label: 'Public Records', count: results.public.length },
                    { id: 'darkWeb', label: 'Dark Web', count: results.darkWeb.length, critical: true },
                    { id: 'removals', label: 'Removals', count: removedCount + removingCount }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`px-6 py-2 rounded-full text-sm font-bold transition-all flex items-center gap-2 ${
                        activeTab === tab.id 
                          ? 'bg-primary text-black' 
                          : 'bg-white/5 text-white/60 hover:bg-white/10'
                      }`}
                    >
                      {tab.label}
                      <span className={`px-2 py-0.5 rounded-full text-[10px] ${activeTab === tab.id ? 'bg-black/20' : 'bg-white/10'}`}>
                        {tab.count}
                      </span>
                      {tab.critical && <span className="w-2 h-2 bg-critical rounded-full animate-ping"></span>}
                    </button>
                  ))}
                </div>
              </div>

              {/* Findings List */}
              <div className="min-h-[400px]">
                {activeTab === 'all' && (
                  <div className="space-y-8">
                    <ResultSection title="Breach Directory" items={results.breaches} emptyMessage="No breach records returned." onRemove={handleRemove} />
                    <ResultSection title="SerpAPI Search Results" items={results.social} emptyMessage="No search results returned." onRemove={handleRemove} />
                    <ResultSection title="Holehe Results" items={results.holehe} emptyMessage="No Holehe results returned." onRemove={handleRemove} />
                    <ResultSection title="theHarvester Results" items={results.harvester} emptyMessage="No Harvester results returned." onRemove={handleRemove} />
                    <ResultSection title="GitHub Results" items={results.github} emptyMessage="No GitHub results returned." onRemove={handleRemove} />
                    <ResultSection title="Maigret Results" items={results.maigret} emptyMessage="No Maigret results returned." onRemove={handleRemove} />
                    <ResultSection title="h8mail Results" items={results.h8mail} emptyMessage="No h8mail results returned." onRemove={handleRemove} />
                    <ResultSection title="PhoneInfoga Results" items={results.phoneinfoga} emptyMessage="No PhoneInfoga results returned." onRemove={handleRemove} />
                    <ResultSection title="Sherlock / Public Records" items={results.public} emptyMessage="No public record results returned." onRemove={handleRemove} />
                    <ResultSection title="Dark Web" items={results.darkWeb} emptyMessage="No dark web results returned." onRemove={handleRemove} />
                  </div>
                )}
                {activeTab === 'breaches' && <ResultSection title="Breach Directory" items={results.breaches} emptyMessage="No breach records returned." onRemove={handleRemove} />}
                {activeTab === 'social' && <ResultSection title="SerpAPI Search Results" items={results.social} emptyMessage="No search results returned." onRemove={handleRemove} />}
                {activeTab === 'holehe' && <ResultSection title="Holehe Results" items={results.holehe} emptyMessage="No Holehe results returned." onRemove={handleRemove} />}
                {activeTab === 'harvester' && <ResultSection title="theHarvester Results" items={results.harvester} emptyMessage="No Harvester results returned." onRemove={handleRemove} />}
                {activeTab === 'github' && <ResultSection title="GitHub Results" items={results.github} emptyMessage="No GitHub results returned." onRemove={handleRemove} />}
                {activeTab === 'maigret' && <ResultSection title="Maigret Results" items={results.maigret} emptyMessage="No Maigret results returned." onRemove={handleRemove} />}
                {activeTab === 'h8mail' && <ResultSection title="h8mail Results" items={results.h8mail} emptyMessage="No h8mail results returned." onRemove={handleRemove} />}
                {activeTab === 'phoneinfoga' && <ResultSection title="PhoneInfoga Results" items={results.phoneinfoga} emptyMessage="No PhoneInfoga results returned." onRemove={handleRemove} />}
                {activeTab === 'public' && <ResultSection title="Sherlock / Public Records" items={results.public} emptyMessage="No public record results returned." onRemove={handleRemove} />}
                {activeTab === 'darkWeb' && (
                  <div className="relative">
                    {results.darkWeb.map((f, i) => (
                      <FindingCard key={f.id} finding={f} index={i} onRemove={handleRemove} />
                    ))}
                  </div>
                )}
                {activeTab === 'removals' && (
                  <div className="space-y-4">
                    <div className="p-6 glass rounded-2xl border-primary/20 mb-6">
                      <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                        <Shield className="text-primary" /> Remediation Strategy
                      </h3>
                      <p className="text-sm text-white/60 leading-relaxed mb-6">
                        Data removal is a legal process, not a technical one. Below are the specific steps to exercise your privacy rights for the identified exposures.
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                          <h4 className="font-bold text-sm mb-2">GDPR Article 17</h4>
                          <p className="text-xs text-white/40">The "Right to be Forgotten" allows you to request the deletion of personal data from any service operating in the EU.</p>
                        </div>
                        <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                          <h4 className="font-bold text-sm mb-2">CCPA Opt-Out</h4>
                          <p className="text-xs text-white/40">California residents can request that businesses stop selling their personal information to third parties.</p>
                        </div>
                      </div>
                    </div>
                    {(removedCount + removingCount === 0) ? (
                      <div className="text-center py-20 glass rounded-2xl border-dashed border-white/10">
                        <Shield className="w-12 h-12 text-white/10 mx-auto mb-4" />
                        <p className="text-white/40">No active remediation requests. Start the process from any finding card.</p>
                      </div>
                    ) : (
                      <>
                        {
                          [...results.breaches, ...results.social, ...results.holehe, ...results.harvester, ...results.github, ...results.maigret, ...results.h8mail, ...results.phoneinfoga, ...results.public, ...results.darkWeb]
                          .filter(f => f.status === 'removing' || f.status === 'removed')
                          .map((f, i) => <FindingCard key={f.id} finding={f} index={i} onRemove={handleRemove} />)
                        }
                      </>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-12 p-6 glass rounded-2xl border-primary/10 flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                    <Shield className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold">Continuous Monitoring Active</h4>
                    <p className="text-sm text-white/40">We'll alert you the moment your data appears in new breaches, public profiles, or credential leaks.</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-24 px-6 bg-white/[0.01]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">Why OpenPrint?</h2>
            <p className="text-white/50 max-w-xl mx-auto">The most comprehensive privacy toolkit for the modern digital age.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { icon: <Search />, title: 'OSINT Framework', desc: 'Leveraging legitimate Open Source Intelligence techniques to map publicly indexed exposure vectors.' },
              { icon: <Eye />, title: 'Breach Correlation', desc: 'Cross-referencing identifiers against verified leak databases and stealer log summaries.' },
              { icon: <RiskGauge score={75} />, title: 'Exposure Quantification', desc: 'A proprietary risk scoring model based on the severity and accessibility of discovered data.' },
              { icon: <Shield />, title: 'Remediation Guides', desc: 'Actionable, legally-informed steps to exercise your Right to Erasure (GDPR/CCPA).' },
              { icon: <Zap />, title: 'Academic Transparency', desc: 'Full disclosure of data sources and API limitations, ensuring a scientifically honest analysis.' },
              { icon: <Download />, title: 'Evidence Export', desc: 'Generate a structured report of findings with direct URLs to the source of exposure.' }
            ].map((f, i) => (
              <div key={i} className="glass p-8 rounded-3xl hover:border-primary/30 transition-all group">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform">
                  {typeof f.icon === 'object' && 'type' in f.icon && f.icon.type === RiskGauge ? <div className="scale-[0.2]"><RiskGauge score={75} /></div> : f.icon}
                </div>
                <h3 className="text-xl font-bold mb-4">{f.title}</h3>
                <p className="text-white/50 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-6 bg-white/[0.01]">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { name: 'Sarah K.', role: 'Teacher', quote: "I had no idea my home address was on 11 different sites. OpenPrint helped me remove 9 of them in a weekend.", initial: 'S' },
              { name: 'Marcus T.', role: 'Software Engineer', quote: "The dark web alert woke me up. My 2019 email was in a breach I'd never heard of. Changed everything instantly.", initial: 'M' },
              { name: 'Priya M.', role: 'Freelance Designer', quote: "Finally, a privacy tool that's actually easy to use. Not technical jargon, just clear steps that actually work.", initial: 'P' }
            ].map((t, i) => (
              <div key={i} className="glass p-8 rounded-3xl">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">{t.initial}</div>
                  <div>
                    <div className="font-bold">{t.name}</div>
                    <div className="text-xs text-white/40">{t.role}</div>
                  </div>
                </div>
                <p className="text-white/70 italic leading-relaxed">"{t.quote}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-4xl font-bold mb-12 text-center">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {[
              { q: 'Is my search data stored?', a: 'No. We use a "zero-retention" policy. Your search query is processed in memory to generate the report and then immediately purged from our systems.' },
              { q: 'How does OpenPrint find my information?', a: 'We utilize a systematic OSINT (Open Source Intelligence) framework that queries publicly indexed data, verified breach repositories, and legal data aggregators.' },
              { q: 'Can OpenPrint actually remove my data?', a: 'Data removal is a legal process. We provide the exact, legally-verified opt-out links and templates required by GDPR/CCPA to help you exercise your Right to Erasure.' },
              { q: 'Why is some social media data missing?', a: 'To respect platform Terms of Service and API restrictions, we only analyze publicly indexed metadata. Private profile data is inaccessible without direct user authorization (OAuth).' },
              { q: 'Is this legal?', a: 'Yes. We only access data that is already publicly available or has been leaked. Our goal is to provide transparency so you can reclaim your digital privacy.' }
            ].map((item, i) => (
              <FAQItem key={i} question={item.q} answer={item.a} />
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto glass-teal p-12 md:p-20 rounded-[3rem] text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-primary shadow-[0_0_20px_#00e5a0]"></div>
          <div className="relative z-10">
            <h2 className="text-4xl md:text-6xl font-bold mb-6">Your privacy won't <br /> protect itself.</h2>
            <p className="text-xl text-white/60 mb-12">Run your free scan now — no account required.</p>
            
            <form onSubmit={handleScan} className="flex flex-col md:flex-row items-center gap-4 max-w-2xl mx-auto">
              <div className="glass w-full px-6 py-4 rounded-2xl flex items-center gap-4 border-white/10">
                <Mail className="text-white/30" />
                <input 
                  type="text" 
                  placeholder="Enter email to scan..." 
                  className="bg-transparent w-full outline-none text-white mono"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <button type="submit" className="btn-primary w-full md:w-auto h-full py-4 px-10 whitespace-nowrap">
                Scan Now
              </button>
            </form>
          </div>
          
          {/* Decorative elements */}
          <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-primary/10 rounded-full blur-3xl"></div>
          <div className="absolute -top-20 -left-20 w-64 h-64 bg-primary/5 rounded-full blur-3xl"></div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center gap-2 mb-6">
                <Fingerprint className="text-primary w-6 h-6" />
                <span className="text-xl font-bold tracking-tighter">Open<span className="text-primary">Print</span></span>
              </div>
              <p className="text-white/40 max-w-sm mb-6">
                An academic OSINT framework for digital footprint analysis. Designed to provide transparency into public data exposure and legal remediation pathways.
              </p>
              <div className="flex gap-4">
                <Twitter className="text-white/40 hover:text-primary cursor-pointer transition-colors" />
                <Github className="text-white/40 hover:text-primary cursor-pointer transition-colors" />
                <Mail className="text-white/40 hover:text-primary cursor-pointer transition-colors" />
              </div>
            </div>
            <div>
              <h4 className="font-bold mb-6 uppercase text-xs tracking-widest text-white/60">Product</h4>
              <ul className="space-y-4 text-sm text-white/40">
                <li className="hover:text-primary cursor-pointer transition-colors">How It Works</li>
                <li className="hover:text-primary cursor-pointer transition-colors">Features</li>
                <li className="hover:text-primary cursor-pointer transition-colors">API</li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-6 uppercase text-xs tracking-widest text-white/60">Legal</h4>
              <ul className="space-y-4 text-sm text-white/40">
                <li className="hover:text-primary cursor-pointer transition-colors">Privacy Policy</li>
                <li className="hover:text-primary cursor-pointer transition-colors">Terms of Service</li>
                <li className="hover:text-primary cursor-pointer transition-colors">Cookie Policy</li>
                <li className="hover:text-primary cursor-pointer transition-colors">Contact</li>
              </ul>
            </div>
          </div>
          <div className="flex flex-col md:flex-row justify-between items-center pt-8 border-t border-white/5 text-xs text-white/20 mono">
            <div>© 2025 OpenPrint Inc. All rights reserved.</div>
            <div className="mt-4 md:mt-0">Designed for a safer, more private internet.</div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FAQItem({ question, answer }: { question: string, answer: string, key?: React.Key }) {
  const [isOpen, setIsOpen] = useState(false);
  
  return (
    <div className="glass rounded-2xl overflow-hidden border-white/5">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-6 flex items-center justify-between text-left hover:bg-white/[0.02] transition-colors"
      >
        <span className="font-bold">{question}</span>
        {isOpen ? <ChevronUp className="text-primary" /> : <ChevronDown className="text-white/40" />}
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
          >
            <div className="px-6 pb-6 text-white/50 text-sm leading-relaxed">
              {answer}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
