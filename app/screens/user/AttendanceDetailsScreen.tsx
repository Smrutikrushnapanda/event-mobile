import { DarkTheme, LightTheme } from "@/app/constants/color";
import { horizontalScale, moderateScale, verticalScale } from "@/utils/metrics";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useColorScheme
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { scanApi, UniversalCheckInResponse } from "@/api/api";
import EditCheckInModal from "@/app/components/EditCheckInModal";

type ActivityType = "entry" | "lunch" | "dinner" | "session";
type AttendeeType = "FARMER" | "GUEST";

interface CheckInHistory {
  entry?: boolean;
  lunch?: boolean;
  dinner?: boolean;
  session?: boolean;
}

interface TodaysCheckIn {
  id: string;
  type: 'entry' | 'lunch' | 'dinner' | 'session';
  scannedAt: string;
  scannedBy: string;
  wasBehalf: boolean;
  wasEdited: boolean;
  originalType?: string;
  checkInDate?: string;
}

interface AttendeeData {
  name: string;
  mobile?: string;
  category?: string;
  village?: string;
  gp?: string;
  block?: string;
  district?: string;
  photoUrl?: string;
  qrCode?: string;
  isAssigned?: boolean;
  sequenceNumber?: number;
  behalfName?: string | null;
  behalfMobile?: string | null;
  behalfGender?: string | null;
  isBehalfAttending?: boolean;
}

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000';

const getTodayDateString = (): string => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const isToday = (dateString: string): boolean => {
  const today = getTodayDateString();
  return dateString === today;
};

export default function AttendanceDetailsScreen() {
  const systemColorScheme = useColorScheme() ?? "light";
  const theme = systemColorScheme === "dark" ? DarkTheme : LightTheme;
  const router = useRouter();
  const params = useLocalSearchParams();
  
  const [attendeeType, setAttendeeType] = useState<AttendeeType | null>(null);
  const [attendeeData, setAttendeeData] = useState<AttendeeData | null>(null);
  const [qrCode, setQrCode] = useState<string>("");
  const [processing, setProcessing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [checkInHistory, setCheckInHistory] = useState<CheckInHistory>({});
  const [selectedActivity, setSelectedActivity] = useState<ActivityType>("entry");
  const [todaysCheckIns, setTodaysCheckIns] = useState<TodaysCheckIn[]>([]);
  
  const [successMessage, setSuccessMessage] = useState<string>("");
  const successOpacity = useRef(new Animated.Value(0)).current;

  const [isBehalfMode, setIsBehalfMode] = useState(false);
  const [behalfName, setBehalfName] = useState("");
  const [behalfMobile, setBehalfMobile] = useState("");
  const [behalfGender, setBehalfGender] = useState<'male' | 'female' | 'others'>('male');

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [selectedCheckInForEdit, setSelectedCheckInForEdit] = useState<{
    id: string;
    type: string;
  } | null>(null);

  const getNextIncompleteActivity = (history: CheckInHistory): ActivityType | null => {
    if (!history.entry) return "entry";
    return null;
  };

  const getSuggestedActivity = (history: CheckInHistory): ActivityType | null => {
    if (!history.entry) return "entry";
    if (!history.lunch) return "lunch";
    if (!history.dinner) return "dinner";
    if (!history.session) return "session";
    return null;
  };

  const allActivitiesComplete = (history: CheckInHistory): boolean => {
    return !!(history.entry && history.lunch && history.dinner && history.session);
  };

  const buildCheckInHistoryFromToday = (checkIns: TodaysCheckIn[]): CheckInHistory => {
    const today = getTodayDateString();
    const todayCheckIns = checkIns.filter(c => c.checkInDate === today);
    
    const history: CheckInHistory = {
      entry: todayCheckIns.some(c => c.type === 'entry'),
      lunch: todayCheckIns.some(c => c.type === 'lunch'),
      dinner: todayCheckIns.some(c => c.type === 'dinner'),
      session: todayCheckIns.some(c => c.type === 'session'),
    };

    console.log('✅ Today\'s check-in history:', history);
    console.log('✅ Today\'s date:', today);
    console.log('✅ Filtered today\'s check-ins:', todayCheckIns);
    
    return history;
  };

  const hasLoadedRef = useRef(false);
  const qrCodeFromParams = params.qrCode as string;

  useEffect(() => {
    if (hasLoadedRef.current) {
      console.log('⏸️ Already loaded, skipping');
      return;
    }

    if (!qrCodeFromParams) {
      console.error('❌ No QR code provided');
      router.back();
      return;
    }

    const loadAttendeeData = async () => {
      try {
        console.log('🔍 Loading data for QR:', qrCodeFromParams);
        
        setQrCode(qrCodeFromParams);
        
        const response: UniversalCheckInResponse = await scanApi.universalLookup(qrCodeFromParams);

        console.log('📦 Lookup response:', response);

        setAttendeeType(response.attendeeType);

        const data = response.data;
        setAttendeeData({
          name: data.name || (response.attendeeType === 'GUEST' ? `${data.category} Guest #${data.sequenceNumber || ''}` : 'Unknown'),
          mobile: data.mobile,
          category: data.category,
          village: data.village,
          gp: data.gp,
          block: data.block,
          district: data.district,
          photoUrl: data.photoUrl,
          qrCode: data.qrCode || qrCodeFromParams,
          isAssigned: data.isAssigned,
          sequenceNumber: data.sequenceNumber,
          behalfName: data.behalfName,
          behalfMobile: data.behalfMobile,
          behalfGender: data.behalfGender,
          isBehalfAttending: data.isBehalfAttending,
        });

        if (data.behalfName && data.behalfMobile && data.behalfGender) {
          setBehalfName(data.behalfName);
          setBehalfMobile(data.behalfMobile);
          setBehalfGender(data.behalfGender as 'male' | 'female' | 'others');
        }

        const allCheckIns: TodaysCheckIn[] = response.data.todaysCheckIns || [];
        setTodaysCheckIns(allCheckIns);

        const history = buildCheckInHistoryFromToday(allCheckIns);
        setCheckInHistory(history);

        const mandatoryActivity = getNextIncompleteActivity(history);
        if (mandatoryActivity) {
          setSelectedActivity(mandatoryActivity);
        } else {
          const suggested = getSuggestedActivity(history);
          if (suggested) {
            setSelectedActivity(suggested);
          }
        }

        hasLoadedRef.current = true;
        setLoading(false);
      } catch (error: any) {
        console.error('❌ Failed to load attendee data:', error);
        console.error('Error response:', error.response?.data);
        
        Alert.alert(
          'Error', 
          error.response?.data?.message || 'Failed to load attendee details'
        );
        setLoading(false);
        router.back();
      }
    };
    
    loadAttendeeData();
  }, [qrCodeFromParams]);

  const showSuccessToast = (message: string) => {
    setSuccessMessage(message);
    Animated.sequence([
      Animated.timing(successOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.delay(2000),
      Animated.timing(successOpacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => setSuccessMessage(""));
  };

  const getActivityInfo = (activity: ActivityType) => {
    const activityMap = {
      entry: { icon: "log-in" as const, label: "Entry", color: theme.primary },
      lunch: { icon: "restaurant" as const, label: "Lunch", color: theme.success },
      dinner: { icon: "moon" as const, label: "Dinner", color: "#F97316" },
      session: { icon: "people" as const, label: "Session", color: "#8B5CF6" },
    };
    return activityMap[activity];
  };

  const validateBehalfForm = (): boolean => {
    if (!behalfName.trim()) {
      Alert.alert("Validation Error", "Please enter behalf person's name");
      return false;
    }
    if (!behalfMobile.trim()) {
      Alert.alert("Validation Error", "Please enter behalf person's mobile number");
      return false;
    }
    if (behalfMobile.trim().length !== 10) {
      Alert.alert("Validation Error", "Mobile number must be 10 digits");
      return false;
    }
    return true;
  };

  const handleConfirmAction = async () => {
    if (!qrCode || !attendeeData) return;
    
    const activityInfo = getActivityInfo(selectedActivity);
    
    if (checkInHistory[selectedActivity]) {
      Alert.alert(
        "Already Marked Today", 
        `${activityInfo.label} has already been marked for today (${getTodayDateString()}).`
      );
      return;
    }

    if (isBehalfMode && attendeeType === 'FARMER') {
      if (!validateBehalfForm()) {
        return;
      }
    }
    
    setProcessing(true);

    try {
      console.log(`📝 Marking ${activityInfo.label} for ${qrCode} on ${getTodayDateString()}`);
      
      const checkInData: any = {
        type: selectedActivity,
        scannedBy: "Volunteer",
        wasBehalf: false,
      };

      if (isBehalfMode && attendeeType === 'FARMER') {
        checkInData.wasBehalf = true;
        checkInData.behalfName = behalfName.trim();
        checkInData.behalfMobile = behalfMobile.trim();
        checkInData.behalfGender = behalfGender;
      }

      console.log('📤 Check-in data:', checkInData);
      
      const response: UniversalCheckInResponse = await scanApi.universalCheckIn(qrCode, checkInData);

      console.log('✅ Check-in response:', response);

      if (!response.success) {
        if (response.alreadyCheckedIn) {
          Alert.alert("Already Checked In", response.message);
          
          const refreshedData = await scanApi.universalLookup(qrCode);
          const allCheckIns = refreshedData.data.todaysCheckIns || [];
          setTodaysCheckIns(allCheckIns);
          const updatedHistory = buildCheckInHistoryFromToday(allCheckIns);
          setCheckInHistory(updatedHistory);
          
          setProcessing(false);
          return;
        }
        throw new Error(response.message || 'Check-in failed');
      }
      
      const refreshedData = await scanApi.universalLookup(qrCode);
      const allCheckIns = refreshedData.data.todaysCheckIns || [];
      setTodaysCheckIns(allCheckIns);
      
      const updatedHistory = buildCheckInHistoryFromToday(allCheckIns);
      setCheckInHistory(updatedHistory);
      
      const successMsg = isBehalfMode && attendeeType === 'FARMER'
        ? `✅ ${activityInfo.label} marked for ${behalfName}! (On behalf)`
        : `✅ ${activityInfo.label} marked for ${attendeeData.name}!`;
      showSuccessToast(successMsg);
      
      const suggested = getSuggestedActivity(updatedHistory);
      if (suggested && suggested !== selectedActivity) {
        setSelectedActivity(suggested);
      }
      
      if (allActivitiesComplete(updatedHistory)) {
        setTimeout(() => {
          router.back();
        }, 2500);
      }
      
      setProcessing(false);
    } catch (error: any) {
      console.error('❌ Check-in Error:', error);
      console.error('Error response:', error.response?.data);
      setProcessing(false);
      
      const errorMessage = error.response?.data?.message || error.message || "Operation failed";
      Alert.alert("Error", errorMessage);
    }
  };

  const handleEditCheckIn = (checkIn: TodaysCheckIn) => {
    console.log('✏️ Opening edit modal for:', checkIn);
    setSelectedCheckInForEdit({
      id: checkIn.id,
      type: checkIn.type,
    });
    setEditModalVisible(true);
  };

  const handleConfirmEdit = async (newType: 'lunch' | 'dinner' | 'session') => {
    if (!selectedCheckInForEdit) return;

    try {
      console.log(`✏️ Editing check-in ${selectedCheckInForEdit.id} from ${selectedCheckInForEdit.type} to ${newType}`);

      const response = await scanApi.editCheckIn(
        selectedCheckInForEdit.id,
        newType,
        'Volunteer'
      );

      console.log('✅ Edit response:', response);

      const updatedData = await scanApi.universalLookup(qrCode);
      const allCheckIns = updatedData.data.todaysCheckIns || [];
      setTodaysCheckIns(allCheckIns);
      
      const updatedHistory = buildCheckInHistoryFromToday(allCheckIns);
      setCheckInHistory(updatedHistory);

      Alert.alert(
        'Success',
        `Check-in updated from ${selectedCheckInForEdit.type} to ${newType}`
      );
    } catch (error: any) {
      console.error('❌ Edit failed:', error);
      Alert.alert('Error', error.message || 'Failed to edit check-in');
      throw error;
    }
  };

  const styles = createStyles(theme);
  const allComplete = allActivitiesComplete(checkInHistory);

  // ✅ Check if behalf button should be disabled (entry already completed)
  const isBehalfButtonDisabled = checkInHistory.entry === true;

  const SuccessToast = () => {
    if (!successMessage) return null;
    
    return (
      <Animated.View 
        style={[
          styles.successToast, 
          { 
            backgroundColor: theme.success,
            opacity: successOpacity,
          }
        ]}
      >
        <Ionicons name="checkmark-circle" size={moderateScale(24)} color="#FFFFFF" />
        <Text style={styles.successToastText}>{successMessage}</Text>
      </Animated.View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.primary} />
          <Text style={[styles.loadingText, { color: theme.text }]}>Loading details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!attendeeData || !attendeeType) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
        <View style={styles.loadingContainer}>
          <Ionicons name="alert-circle" size={moderateScale(48)} color={theme.danger} />
          <Text style={[styles.errorText, { color: theme.text }]}>Failed to load attendee data</Text>
          <TouchableOpacity 
            style={[styles.retryButton, { backgroundColor: theme.primary }]}
            onPress={() => router.back()}
          >
            <Text style={styles.retryButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const todayDate = getTodayDateString();
  const displayCheckIns = todaysCheckIns.filter(c => c.checkInDate === todayDate);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <SuccessToast />
      
      <View style={[styles.header, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={moderateScale(24)} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Mark Attendance</Text>
        <View style={styles.headerBadge}>
          <Text style={[styles.headerBadgeText, { 
            color: attendeeType === 'FARMER' ? theme.primary : theme.accent 
          }]}>
            {attendeeType === 'FARMER' ? '👨‍🌾 Farmer' : '⭐ Guest'}
          </Text>
        </View>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.photoContainer}>
          {attendeeType === 'FARMER' && attendeeData.photoUrl ? (
            <Image
              source={{ uri: `${API_URL}${attendeeData.photoUrl}` }}
              style={styles.userPhoto}
            />
          ) : (
            <View style={[styles.photoPlaceholder, { backgroundColor: theme.primary + '20' }]}>
              <Ionicons 
                name={attendeeType === 'FARMER' ? "person" : "star"} 
                size={moderateScale(50)} 
                color={theme.primary} 
              />
            </View>
          )}
        </View>

        <View style={styles.nameSection}>
          <Text style={[styles.userName, { color: theme.text }]}>
            {attendeeData.name}
          </Text>
          
          <View style={[styles.qrBadge, { backgroundColor: theme.primary + '15' }]}>
            <Ionicons name="qr-code" size={moderateScale(14)} color={theme.primary} />
            <Text style={[styles.qrText, { color: theme.primary }]}>
              {qrCode}
            </Text>
          </View>
          
          {attendeeType === 'GUEST' && (
            <View style={[styles.categoryBadge, { 
              backgroundColor: attendeeData.category === 'DELEGATE' ? theme.primary + '15' :
                              attendeeData.category === 'VVIP' ? theme.accent + '15' :
                              theme.success + '15'
            }]}>
              <Text style={[styles.categoryText, { 
                color: attendeeData.category === 'DELEGATE' ? theme.primary :
                       attendeeData.category === 'VVIP' ? theme.accent :
                       theme.success
              }]}>
                {attendeeData.category}
              </Text>
            </View>
          )}
          
          {attendeeType === 'GUEST' && !attendeeData.isAssigned && (
            <View style={[styles.unassignedBadge, { backgroundColor: theme.warning + '15' }]}>
              <Ionicons name="information-circle" size={moderateScale(16)} color={theme.warning} />
              <Text style={[styles.unassignedText, { color: theme.warning }]}>
                Not yet assigned to person
              </Text>
            </View>
          )}
        </View>

        {allComplete && (
          <View style={[styles.completeBanner, { backgroundColor: theme.success + '15' }]}>
            <Ionicons name="checkmark-circle" size={moderateScale(24)} color={theme.success} />
            <Text style={[styles.completeText, { color: theme.success }]}>
              All Activities Completed Today! 🎉
            </Text>
          </View>
        )}

        {/* ✅ UPDATED: Behalf Toggle Section - Disabled after entry check-in */}
        {!allComplete && attendeeType === 'FARMER' && (
          <View style={styles.behalfToggleSection}>
            <TouchableOpacity
              style={[
                styles.behalfToggleButton,
                { 
                  backgroundColor: isBehalfMode ? theme.primary : theme.card,
                  borderColor: isBehalfMode ? theme.primary : theme.border,
                  opacity: isBehalfButtonDisabled ? 0.5 : 1,
                }
              ]}
              onPress={() => !isBehalfButtonDisabled && setIsBehalfMode(!isBehalfMode)}
              disabled={isBehalfButtonDisabled}
            >
              <View style={[
                styles.behalfToggleIcon,
                { backgroundColor: isBehalfMode ? '#FFFFFF' : theme.primary + '15' }
              ]}>
                <Ionicons 
                  name={isBehalfButtonDisabled ? "lock-closed" : (isBehalfMode ? "person-add" : "person-add-outline")} 
                  size={moderateScale(20)} 
                  color={isBehalfButtonDisabled ? theme.mutedText : theme.primary} 
                />
              </View>
              <View style={styles.behalfToggleTextContainer}>
                <Text style={[
                  styles.behalfToggleTitle,
                  { color: isBehalfMode ? '#FFFFFF' : theme.text }
                ]}>
                  {isBehalfButtonDisabled 
                    ? 'Behalf mode locked' 
                    : (isBehalfMode ? 'Checking in on behalf' : 'Check-in on behalf')}
                </Text>
                <Text style={[
                  styles.behalfToggleSubtitle,
                  { color: isBehalfMode ? 'rgba(255,255,255,0.8)' : theme.mutedText }
                ]}>
                  {isBehalfButtonDisabled 
                    ? 'Entry already completed - behalf mode unavailable' 
                    : (isBehalfMode ? 'Mark attendance for someone else' : 'Tap to enable behalf mode')}
                </Text>
              </View>
              <Ionicons 
                name={isBehalfButtonDisabled ? "lock-closed" : (isBehalfMode ? "checkmark-circle" : "chevron-forward")} 
                size={moderateScale(24)} 
                color={isBehalfButtonDisabled ? theme.mutedText : (isBehalfMode ? '#FFFFFF' : theme.mutedText)} 
              />
            </TouchableOpacity>

            {isBehalfMode && !isBehalfButtonDisabled && (
              <View style={[styles.behalfForm, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <Text style={[styles.behalfFormTitle, { color: theme.text }]}>
                  Behalf Person Details
                </Text>

                <View style={styles.inputGroup}>
                  <Text style={[styles.inputLabel, { color: theme.mutedText }]}>
                    Full Name <Text style={{ color: theme.danger }}>*</Text>
                  </Text>
                  <TextInput
                    style={[
                      styles.textInput,
                      { 
                        backgroundColor: theme.surface,
                        borderColor: theme.border,
                        color: theme.text
                      }
                    ]}
                    placeholder="Enter full name"
                    placeholderTextColor={theme.mutedText}
                    value={behalfName}
                    onChangeText={setBehalfName}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={[styles.inputLabel, { color: theme.mutedText }]}>
                    Mobile Number <Text style={{ color: theme.danger }}>*</Text>
                  </Text>
                  <TextInput
                    style={[
                      styles.textInput,
                      { 
                        backgroundColor: theme.surface,
                        borderColor: theme.border,
                        color: theme.text
                      }
                    ]}
                    placeholder="Enter 10-digit mobile number"
                    placeholderTextColor={theme.mutedText}
                    value={behalfMobile}
                    onChangeText={setBehalfMobile}
                    keyboardType="phone-pad"
                    maxLength={10}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={[styles.inputLabel, { color: theme.mutedText }]}>
                    Gender <Text style={{ color: theme.danger }}>*</Text>
                  </Text>
                  <View style={styles.genderButtons}>
                    {(['male', 'female', 'others'] as const).map((gender) => (
                      <TouchableOpacity
                        key={gender}
                        style={[
                          styles.genderButton,
                          {
                            backgroundColor: behalfGender === gender ? theme.primary : theme.surface,
                            borderColor: behalfGender === gender ? theme.primary : theme.border,
                          }
                        ]}
                        onPress={() => setBehalfGender(gender)}
                      >
                        <Text style={[
                          styles.genderButtonText,
                          { color: behalfGender === gender ? '#FFFFFF' : theme.text }
                        ]}>
                          {gender.charAt(0).toUpperCase() + gender.slice(1)}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={[styles.behalfInfoBox, { backgroundColor: theme.primary + '10', borderColor: theme.primary + '30' }]}>
                  <Ionicons name="information-circle" size={moderateScale(16)} color={theme.primary} />
                  <Text style={[styles.behalfInfoText, { color: theme.primary }]}>
                    Attendance will be marked for the behalf person, not {attendeeData.name}
                  </Text>
                </View>
              </View>
            )}
          </View>
        )}

        {!allComplete && (
          <View style={styles.activitySelectionContainer}>
            <Text style={[styles.activitySelectionTitle, { color: theme.text }]}>
              Select Activity to Mark
            </Text>
            <View style={styles.activitySelectionGrid}>
              {(['entry', 'lunch', 'dinner', 'session'] as ActivityType[]).map((activity) => {
                const info = getActivityInfo(activity);
                const isCompleted = checkInHistory[activity];
                const isSelected = selectedActivity === activity;
                
                return (
                  <TouchableOpacity
                    key={activity}
                    style={[
                      styles.activitySelectionItem,
                      { 
                        backgroundColor: isSelected ? info.color + '20' : theme.card,
                        borderColor: isSelected ? info.color : theme.border,
                        opacity: isCompleted ? 0.5 : 1,
                      },
                    ]}
                    onPress={() => !isCompleted && setSelectedActivity(activity)}
                    disabled={isCompleted}
                  >
                    <Ionicons 
                      name={isCompleted ? "checkmark-circle" : info.icon} 
                      size={moderateScale(28)} 
                      color={isCompleted ? theme.success : isSelected ? info.color : theme.mutedText} 
                    />
                    <Text 
                      style={[
                        styles.activitySelectionLabel, 
                        { color: isSelected ? info.color : theme.text }
                      ]}
                    >
                      {info.label}
                    </Text>
                    {isCompleted && (
                      <Text style={[styles.completedLabel, { color: theme.success }]}>
                        ✓ Done
                      </Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        <View style={styles.activityStatusContainer}>
          <Text style={[styles.activityStatusTitle, { color: theme.text }]}>
            Activity Status (Today: {todayDate})
          </Text>
          <View style={styles.activityStatusGrid}>
            {(['entry', 'lunch', 'dinner', 'session'] as ActivityType[]).map((activity) => {
              const info = getActivityInfo(activity);
              return (
                <View key={activity} style={styles.activityStatusItem}>
                  <Ionicons 
                    name={checkInHistory[activity] ? "checkmark-circle" : "ellipse-outline"} 
                    size={moderateScale(24)} 
                    color={checkInHistory[activity] ? theme.success : theme.mutedText} 
                  />
                  <Text style={[styles.activityStatusText, { color: theme.mutedText }]}>
                    {info.label}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {displayCheckIns.length > 0 && (
          <View style={styles.todaysCheckInsSection}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Today's Check-ins ({todayDate})
            </Text>
            
            {displayCheckIns.map((checkIn) => {
              const activityInfo = getActivityInfo(checkIn.type);
              const canEdit = checkIn.type !== 'entry';
              
              return (
                <View 
                  key={checkIn.id} 
                  style={[
                    styles.checkInItem, 
                    { 
                      backgroundColor: theme.card,
                      borderLeftColor: activityInfo.color,
                    }
                  ]}
                >
                  <View style={[
                    styles.checkInIconContainer,
                    { backgroundColor: activityInfo.color + '15' }
                  ]}>
                    <Ionicons 
                      name={activityInfo.icon} 
                      size={moderateScale(20)} 
                      color={activityInfo.color} 
                    />
                  </View>

                  <View style={styles.checkInContent}>
                    <View style={styles.checkInHeader}>
                      <Text style={[styles.checkInType, { color: theme.text }]}>
                        {activityInfo.label}
                      </Text>
                      {checkIn.wasEdited && (
                        <View style={[
                          styles.editedBadge,
                          { backgroundColor: theme.warning + '15' }
                        ]}>
                          <Ionicons 
                            name="create" 
                            size={moderateScale(12)} 
                            color={theme.warning} 
                          />
                          <Text style={[styles.editedBadgeText, { color: theme.warning }]}>
                            Edited
                          </Text>
                        </View>
                      )}
                    </View>

                    <Text style={[styles.checkInTime, { color: theme.mutedText }]}>
                      {new Date(checkIn.scannedAt).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </Text>

                    {checkIn.wasEdited && checkIn.originalType && (
                      <Text style={[styles.originalTypeText, { color: theme.mutedText }]}>
                        Originally: {checkIn.originalType.toUpperCase()}
                      </Text>
                    )}

                    {checkIn.wasBehalf && (
                      <View style={[
                        styles.behalfBadge,
                        { backgroundColor: theme.primary + '10' }
                      ]}>
                        <Ionicons 
                          name="person-add" 
                          size={moderateScale(12)} 
                          color={theme.primary} 
                        />
                        <Text style={[styles.behalfBadgeText, { color: theme.primary }]}>
                          On Behalf
                        </Text>
                      </View>
                    )}
                  </View>

                  {canEdit && (
                    <TouchableOpacity
                      style={[
                        styles.editButton,
                        { backgroundColor: theme.primary + '15' }
                      ]}
                      onPress={() => handleEditCheckIn(checkIn)}
                    >
                      <Ionicons 
                        name="create-outline" 
                        size={moderateScale(18)} 
                        color={theme.primary} 
                      />
                    </TouchableOpacity>
                  )}
                </View>
              );
            })}
          </View>
        )}

        <View style={styles.detailsGrid}>
          {attendeeType === 'FARMER' ? (
            <>
              <View style={[styles.detailCard, { backgroundColor: theme.card }]}>
                <Ionicons name="call" size={moderateScale(18)} color={theme.primary} />
                <Text style={[styles.detailLabel, { color: theme.mutedText }]}>Mobile</Text>
                <Text style={[styles.detailValue, { color: theme.text }]}>
                  {attendeeData.mobile || 'N/A'}
                </Text>
              </View>

              <View style={[styles.detailCard, { backgroundColor: theme.card }]}>
                <Ionicons name="location" size={moderateScale(18)} color={theme.primary} />
                <Text style={[styles.detailLabel, { color: theme.mutedText }]}>Village</Text>
                <Text style={[styles.detailValue, { color: theme.text }]}>
                  {attendeeData.village || 'N/A'}
                </Text>
              </View>

              <View style={[styles.detailCard, { backgroundColor: theme.card }]}>
                <Ionicons name="business" size={moderateScale(18)} color={theme.primary} />
                <Text style={[styles.detailLabel, { color: theme.mutedText }]}>Block</Text>
                <Text style={[styles.detailValue, { color: theme.text }]}>
                  {attendeeData.block || 'N/A'}
                </Text>
              </View>

              <View style={[styles.detailCard, { backgroundColor: theme.card }]}>
                <Ionicons name="map" size={moderateScale(18)} color={theme.primary} />
                <Text style={[styles.detailLabel, { color: theme.mutedText }]}>District</Text>
                <Text style={[styles.detailValue, { color: theme.text }]}>
                  {attendeeData.district || 'N/A'}
                </Text>
              </View>

              <View style={[styles.detailCard, { backgroundColor: theme.card }]}>
                <Ionicons name="pricetag" size={moderateScale(18)} color={theme.primary} />
                <Text style={[styles.detailLabel, { color: theme.mutedText }]}>Category</Text>
                <Text style={[styles.detailValue, { color: theme.text }]} numberOfLines={1}>
                  {attendeeData.category || 'N/A'}
                </Text>
              </View>
            </>
          ) : (
            <>
              <View style={[styles.detailCard, { backgroundColor: theme.card }]}>
                <Ionicons name="star" size={moderateScale(18)} color={theme.accent} />
                <Text style={[styles.detailLabel, { color: theme.mutedText }]}>Pass Type</Text>
                <Text style={[styles.detailValue, { color: theme.text }]}>
                  {attendeeData.category}
                </Text>
              </View>

              {attendeeData.mobile && (
                <View style={[styles.detailCard, { backgroundColor: theme.card }]}>
                  <Ionicons name="call" size={moderateScale(18)} color={theme.primary} />
                  <Text style={[styles.detailLabel, { color: theme.mutedText }]}>Mobile</Text>
                  <Text style={[styles.detailValue, { color: theme.text }]}>
                    {attendeeData.mobile}
                  </Text>
                </View>
              )}

              <View style={[styles.detailCard, { backgroundColor: theme.card }]}>
                <Ionicons 
                  name={attendeeData.isAssigned ? "checkmark-circle" : "close-circle"} 
                  size={moderateScale(18)} 
                  color={attendeeData.isAssigned ? theme.success : theme.danger} 
                />
                <Text style={[styles.detailLabel, { color: theme.mutedText }]}>Status</Text>
                <Text style={[styles.detailValue, { color: theme.text }]}>
                  {attendeeData.isAssigned ? 'Assigned' : 'Unassigned'}
                </Text>
              </View>
            </>
          )}
        </View>
      </ScrollView>

      {!allComplete && (
        <View style={[styles.actionButtons, { backgroundColor: theme.surface }]}>
          <TouchableOpacity
            style={[styles.cancelButton, { backgroundColor: theme.danger + '15' }]}
            onPress={() => router.back()}
            disabled={processing}
          >
            <Ionicons name="close-circle" size={moderateScale(20)} color={theme.danger} />
            <Text style={[styles.cancelButtonText, { color: theme.danger }]}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.confirmButton, 
              { backgroundColor: getActivityInfo(selectedActivity).color }
            ]}
            onPress={handleConfirmAction}
            disabled={processing}
          >
            {processing ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <>
                <Ionicons 
                  name={getActivityInfo(selectedActivity).icon} 
                  size={moderateScale(20)} 
                  color="#FFFFFF" 
                />
                <Text style={styles.confirmButtonText}>
                  Mark {getActivityInfo(selectedActivity).label}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      )}

      <EditCheckInModal
        visible={editModalVisible}
        currentType={selectedCheckInForEdit?.type || 'entry'}
        onClose={() => {
          setEditModalVisible(false);
          setSelectedCheckInForEdit(null);
        }}
        onConfirm={handleConfirmEdit}
      />
    </SafeAreaView>
  );
}

const createStyles = (theme: typeof DarkTheme) => StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: horizontalScale(20),
  },
  loadingText: {
    marginTop: verticalScale(12),
    fontSize: moderateScale(16),
    fontWeight: '500',
  },
  errorText: {
    marginTop: verticalScale(12),
    fontSize: moderateScale(16),
    fontWeight: '500',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: verticalScale(20),
    paddingVertical: verticalScale(12),
    paddingHorizontal: horizontalScale(24),
    borderRadius: moderateScale(12),
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: moderateScale(16),
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(12),
    borderBottomWidth: 1,
  },
  backButton: {
    padding: moderateScale(8),
  },
  headerTitle: {
    fontSize: moderateScale(18),
    fontWeight: '700',
    flex: 1,
    marginLeft: horizontalScale(8),
  },
  headerBadge: {
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(6),
    borderRadius: moderateScale(12),
    backgroundColor: 'rgba(37, 99, 235, 0.1)',
  },
  headerBadgeText: {
    fontSize: moderateScale(12),
    fontWeight: '600',
  },
  scrollView: { flex: 1 },
  scrollContent: {
    paddingHorizontal: horizontalScale(20),
    paddingVertical: verticalScale(20),
    paddingBottom: verticalScale(100),
  },
  successToast: {
    position: 'absolute',
    top: verticalScale(12),
    left: horizontalScale(20),
    right: horizontalScale(20),
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(12),
    paddingVertical: verticalScale(16),
    paddingHorizontal: horizontalScale(20),
    borderRadius: moderateScale(12),
    zIndex: 1000,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  successToastText: {
    color: '#FFFFFF',
    fontSize: moderateScale(15),
    fontWeight: '600',
    flex: 1,
  },
  photoContainer: {
    alignItems: 'center',
    marginBottom: verticalScale(16),
  },
  userPhoto: {
    width: moderateScale(100),
    height: moderateScale(100),
    borderRadius: moderateScale(50),
    borderWidth: 3,
    borderColor: '#2563EB',
  },
  photoPlaceholder: {
    width: moderateScale(100),
    height: moderateScale(100),
    borderRadius: moderateScale(50),
    justifyContent: 'center',
    alignItems: 'center',
  },
  nameSection: {
    alignItems: 'center',
    marginBottom: verticalScale(16),
    gap: verticalScale(8),
  },
  userName: {
    fontSize: moderateScale(24),
    fontWeight: '700',
  },
  qrBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(6),
    paddingVertical: verticalScale(6),
    paddingHorizontal: horizontalScale(12),
    borderRadius: moderateScale(12),
  },
  qrText: {
    fontSize: moderateScale(12),
    fontWeight: '600',
  },
  categoryBadge: {
    paddingVertical: verticalScale(6),
    paddingHorizontal: horizontalScale(16),
    borderRadius: moderateScale(12),
  },
  categoryText: {
    fontSize: moderateScale(13),
    fontWeight: '700',
  },
  unassignedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(6),
    paddingVertical: verticalScale(8),
    paddingHorizontal: horizontalScale(12),
    borderRadius: moderateScale(12),
  },
  unassignedText: {
    fontSize: moderateScale(12),
    fontWeight: '600',
  },
  completeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(12),
    padding: moderateScale(16),
    borderRadius: moderateScale(12),
    marginBottom: verticalScale(16),
  },
  completeText: {
    fontSize: moderateScale(16),
    fontWeight: '700',
  },
  behalfToggleSection: {
    marginBottom: verticalScale(20),
    gap: verticalScale(12),
  },
  behalfToggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: moderateScale(16),
    borderRadius: moderateScale(16),
    borderWidth: 2,
    gap: horizontalScale(12),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  behalfToggleIcon: {
    width: moderateScale(44),
    height: moderateScale(44),
    borderRadius: moderateScale(22),
    justifyContent: 'center',
    alignItems: 'center',
  },
  behalfToggleTextContainer: {
    flex: 1,
    gap: verticalScale(2),
  },
  behalfToggleTitle: {
    fontSize: moderateScale(15),
    fontWeight: '700',
  },
  behalfToggleSubtitle: {
    fontSize: moderateScale(12),
    fontWeight: '500',
  },
  behalfForm: {
    padding: moderateScale(16),
    borderRadius: moderateScale(12),
    borderWidth: 1,
    gap: verticalScale(14),
  },
  behalfFormTitle: {
    fontSize: moderateScale(16),
    fontWeight: '700',
    marginBottom: verticalScale(4),
  },
  inputGroup: {
    gap: verticalScale(6),
  },
  inputLabel: {
    fontSize: moderateScale(13),
    fontWeight: '600',
  },
  textInput: {
    paddingVertical: verticalScale(12),
    paddingHorizontal: horizontalScale(14),
    borderRadius: moderateScale(10),
    borderWidth: 1,
    fontSize: moderateScale(15),
  },
  genderButtons: {
    flexDirection: 'row',
    gap: horizontalScale(8),
  },
  genderButton: {
    flex: 1,
    paddingVertical: verticalScale(12),
    paddingHorizontal: horizontalScale(16),
    borderRadius: moderateScale(10),
    borderWidth: 1.5,
    alignItems: 'center',
  },
  genderButtonText: {
    fontSize: moderateScale(14),
    fontWeight: '600',
  },
  behalfInfoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: moderateScale(12),
    borderRadius: moderateScale(10),
    borderWidth: 1,
    gap: horizontalScale(8),
  },
  behalfInfoText: {
    flex: 1,
    fontSize: moderateScale(12),
    fontWeight: '500',
    lineHeight: moderateScale(18),
  },
  activitySelectionContainer: {
    marginBottom: verticalScale(16),
  },
  activitySelectionTitle: {
    fontSize: moderateScale(16),
    fontWeight: '700',
    marginBottom: verticalScale(12),
  },
  activitySelectionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: horizontalScale(10),
  },
  activitySelectionItem: {
    width: '48%',
    padding: moderateScale(16),
    borderRadius: moderateScale(12),
    alignItems: 'center',
    gap: verticalScale(8),
    borderWidth: 2,
  },
  activitySelectionLabel: {
    fontSize: moderateScale(14),
    fontWeight: '600',
  },
  completedLabel: {
    fontSize: moderateScale(11),
    fontWeight: '600',
  },
  activityStatusContainer: {
    marginBottom: verticalScale(16),
    padding: moderateScale(12),
    backgroundColor: 'rgba(37, 99, 235, 0.05)',
    borderRadius: moderateScale(12),
  },
  activityStatusTitle: {
    fontSize: moderateScale(14),
    fontWeight: '600',
    marginBottom: verticalScale(10),
  },
  activityStatusGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  activityStatusItem: {
    alignItems: 'center',
    gap: verticalScale(6),
  },
  activityStatusText: {
    fontSize: moderateScale(11),
    fontWeight: '500',
  },
  todaysCheckInsSection: {
    marginBottom: verticalScale(16),
  },
  sectionTitle: {
    fontSize: moderateScale(16),
    fontWeight: '700',
    marginBottom: verticalScale(12),
  },
  checkInItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: moderateScale(12),
    borderRadius: moderateScale(12),
    marginBottom: verticalScale(8),
    borderLeftWidth: 4,
    gap: horizontalScale(12),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  checkInIconContainer: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkInContent: {
    flex: 1,
    gap: verticalScale(2),
  },
  checkInHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(8),
  },
  checkInType: {
    fontSize: moderateScale(15),
    fontWeight: '700',
  },
  checkInTime: {
    fontSize: moderateScale(12),
    fontWeight: '500',
  },
  originalTypeText: {
    fontSize: moderateScale(11),
    fontWeight: '500',
    fontStyle: 'italic',
  },
  editedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(4),
    paddingVertical: verticalScale(3),
    paddingHorizontal: horizontalScale(8),
    borderRadius: moderateScale(8),
  },
  editedBadgeText: {
    fontSize: moderateScale(10),
    fontWeight: '600',
  },
  behalfBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(4),
    paddingVertical: verticalScale(3),
    paddingHorizontal: horizontalScale(8),
    borderRadius: moderateScale(8),
    alignSelf: 'flex-start',
    marginTop: verticalScale(4),
  },
  behalfBadgeText: {
    fontSize: moderateScale(10),
    fontWeight: '600',
  },
  editButton: {
    width: moderateScale(36),
    height: moderateScale(36),
    borderRadius: moderateScale(18),
    justifyContent: 'center',
    alignItems: 'center',
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: horizontalScale(10),
    marginBottom: verticalScale(16),
  },
  detailCard: {
    width: '48%',
    padding: moderateScale(12),
    borderRadius: moderateScale(12),
    alignItems: 'center',
    gap: verticalScale(4),
  },
  detailLabel: {
    fontSize: moderateScale(11),
    fontWeight: '500',
  },
  detailValue: {
    fontSize: moderateScale(14),
    fontWeight: '600',
    textAlign: 'center',
  },
  actionButtons: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    paddingHorizontal: horizontalScale(20),
    paddingVertical: verticalScale(16),
    gap: horizontalScale(12),
  },
  cancelButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(14),
    borderRadius: moderateScale(12),
    gap: horizontalScale(6),
  },
  cancelButtonText: {
    fontSize: moderateScale(15),
    fontWeight: '600',
  },
  confirmButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(14),
    borderRadius: moderateScale(12),
    gap: horizontalScale(6),
  },
  confirmButtonText: {
    fontSize: moderateScale(15),
    fontWeight: '600',
    color: '#FFFFFF',
  },
});