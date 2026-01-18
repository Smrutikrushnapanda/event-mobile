import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Platform,
  PermissionsAndroid,
  Linking,
  Dimensions,
  KeyboardAvoidingView,
  Keyboard,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { launchImageLibrary, ImagePickerResponse } from 'react-native-image-picker';
import { volunteerApi, CreateVolunteerData } from '../../../api/api';
import { odishaDistricts, odishaBlocks, odishaDepartments, genderOptions } from '../../constants/odishaData';
import { useTheme } from '../../contexts/ThemeContext';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { horizontalScale, verticalScale, moderateScale } from '../../../utils/metrics';

const { width } = Dimensions.get('window');

const Register = () => {
  const { theme } = useTheme();
  const router = useRouter();
  const scrollViewRef = useRef<ScrollView>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    email: '',
    age: '',
    gender: '',
    district: '',
    block: '',
    address: '',
    department: '',
    experience: '',
    password: '',
    confirmPassword: '',
  });

  const [photo, setPhoto] = useState<any>(null);
  const [availableBlocks, setAvailableBlocks] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    if (formData.district) {
      setAvailableBlocks(odishaBlocks[formData.district] || []);
      setFormData(prev => ({ ...prev, block: '' }));
    }
  }, [formData.district]);

  const handleChange = (name: string, value: string) => {
    setFormData({ ...formData, [name]: value });
  };

  const requestStoragePermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const androidVersion = Platform.Version;
        
        if (androidVersion >= 33) {
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
            {
              title: 'Photo Access Permission',
              message: 'This app needs access to your photos',
              buttonNeutral: 'Ask Me Later',
              buttonNegative: 'Cancel',
              buttonPositive: 'OK',
            },
          );
          
          if (granted === PermissionsAndroid.RESULTS.GRANTED) {
            return true;
          } else if (granted === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
            Alert.alert(
              'Permission Required',
              'Please enable photo access in settings',
              [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Open Settings', onPress: () => Linking.openSettings() },
              ]
            );
            return false;
          }
          return false;
        } else {
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
          );
          return granted === PermissionsAndroid.RESULTS.GRANTED;
        }
      } catch (err) {
        console.warn(err);
        return false;
      }
    }
    return true;
  };

  const pickImage = async () => {
    const hasPermission = await requestStoragePermission();
    if (!hasPermission) return;

    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.8,
        maxWidth: 1000,
        maxHeight: 1000,
      },
      (response: ImagePickerResponse) => {
        if (response.didCancel) {
          console.log('User cancelled image picker');
        } else if (response.errorCode) {
          Alert.alert('Error', response.errorMessage || 'Failed to pick image');
        } else if (response.assets && response.assets.length > 0) {
          const asset = response.assets[0];
          setPhoto({
            uri: asset.uri,
            type: asset.type || 'image/jpeg',
            fileName: asset.fileName || 'photo.jpg',
          });
        }
      }
    );
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      Alert.alert('Error', 'Please enter your name');
      return false;
    }
    if (!/^[0-9]{10}$/.test(formData.mobile)) {
      Alert.alert('Error', 'Please enter valid 10-digit mobile number');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      Alert.alert('Error', 'Please enter valid email address');
      return false;
    }
    
    const ageValue = formData.age.trim();
    if (!ageValue) {
      Alert.alert('Error', 'Please enter your age');
      return false;
    }
    
    const age = parseInt(ageValue);
    if (isNaN(age)) {
      Alert.alert('Error', 'Please enter a valid age (numbers only)');
      return false;
    }
    
    if (age < 18) {
      Alert.alert('Error', 'You must be at least 18 years old');
      return false;
    }
    
    if (age > 70) {
      Alert.alert('Error', 'Age must not exceed 70 years');
      return false;
    }
    
    if (!formData.gender) {
      Alert.alert('Error', 'Please select gender');
      return false;
    }
    if (!formData.district) {
      Alert.alert('Error', 'Please select district');
      return false;
    }
    if (!formData.block) {
      Alert.alert('Error', 'Please select block');
      return false;
    }
    if (!formData.address.trim()) {
      Alert.alert('Error', 'Please enter address');
      return false;
    }
    if (!formData.department) {
      Alert.alert('Error', 'Please select department');
      return false;
    }
    if (!formData.experience.trim()) {
      Alert.alert('Error', 'Please describe your experience');
      return false;
    }
    
    // Password validation
    if (!formData.password) {
      Alert.alert('Error', 'Please enter a password');
      return false;
    }
    if (formData.password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return false;
    }
    
    return true;
  };

  const handleSubmit = async () => {
    // Dismiss keyboard before validation
    Keyboard.dismiss();
    
    if (!validateForm()) return;

    setLoading(true);
    try {
      const data: CreateVolunteerData = {
        name: formData.name,
        mobile: formData.mobile,
        email: formData.email,
        age: parseInt(formData.age),
        gender: formData.gender,
        district: formData.district,
        block: formData.block,
        address: formData.address,
        department: formData.department,
        experience: formData.experience,
        password: formData.password,
        ...(photo && { photo }),
      };

      await volunteerApi.register(data);
      setSuccess(true);
      Alert.alert(
        'Success!',
        'Registration submitted! Your account is pending admin approval. You will be able to login once approved.',
        [{ text: 'OK', onPress: resetForm }]
      );
    } catch (error: any) {
      console.error('Registration error:', error);
      const message = error.response?.data?.message || 'Registration failed. Please try again.';
      Alert.alert('Error', message);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      mobile: '',
      email: '',
      age: '',
      gender: '',
      district: '',
      block: '',
      address: '',
      department: '',
      experience: '',
      password: '',
      confirmPassword: '',
    });
    setPhoto(null);
    setSuccess(false);
  };

  const styles = createStyles(theme, width);

  return (
    <KeyboardAvoidingView 
      style={[styles.container, { backgroundColor: theme.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
    >
      {/* Header with Back Button */}
      <View style={[styles.header, { backgroundColor: theme.primary }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={moderateScale(24)} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>Volunteer Registration</Text>
          <Text style={styles.headerSubtitle}>Join us in making a difference</Text>
        </View>
        <View style={styles.headerRightPlaceholder} />
      </View>

      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.form}>
          {/* Photo Upload */}
          <View style={styles.photoSection}>
            <TouchableOpacity 
              style={[styles.photoButton, { borderColor: theme.primary }]} 
              onPress={pickImage}
              activeOpacity={0.7}
            >
              {photo ? (
                <Ionicons 
                  name="checkmark-circle" 
                  size={moderateScale(80)} 
                  color={theme.success} 
                />
              ) : (
                <View style={styles.photoPlaceholder}>
                  <Ionicons 
                    name="camera" 
                    size={moderateScale(40)} 
                    color={theme.primary} 
                  />
                  <Text style={[styles.photoPlaceholderSubtext, { color: theme.mutedText }]}>
                    Upload Photo
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* Name */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.text }]}>Full Name *</Text>
            <TextInput
              style={[styles.input, { 
                backgroundColor: theme.card, 
                color: theme.text,
                borderColor: theme.border 
              }]}
              placeholder="Enter your full name"
              placeholderTextColor={theme.mutedText}
              value={formData.name}
              onChangeText={(text) => handleChange('name', text)}
            />
          </View>

          {/* Mobile and Email */}
          <View style={styles.row}>
            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={[styles.label, { color: theme.text }]}>Mobile *</Text>
              <TextInput
                style={[styles.input, { 
                  backgroundColor: theme.card, 
                  color: theme.text,
                  borderColor: theme.border 
                }]}
                placeholder="10 digits"
                placeholderTextColor={theme.mutedText}
                value={formData.mobile}
                onChangeText={(text) => handleChange('mobile', text)}
                keyboardType="phone-pad"
                maxLength={10}
              />
            </View>
            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={[styles.label, { color: theme.text }]}>Email *</Text>
              <TextInput
                style={[styles.input, { 
                  backgroundColor: theme.card, 
                  color: theme.text,
                  borderColor: theme.border 
                }]}
                placeholder="email@example.com"
                placeholderTextColor={theme.mutedText}
                value={formData.email}
                onChangeText={(text) => handleChange('email', text)}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
          </View>

          {/* Age and Gender */}
          <View style={styles.row}>
            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={[styles.label, { color: theme.text }]}>Age *</Text>
              <TextInput
                style={[styles.input, { 
                  backgroundColor: theme.card, 
                  color: theme.text,
                  borderColor: theme.border 
                }]}
                placeholder="18-70"
                placeholderTextColor={theme.mutedText}
                value={formData.age}
                onChangeText={(text) => handleChange('age', text)}
                keyboardType="number-pad"
                maxLength={2}
              />
            </View>
            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={[styles.label, { color: theme.text }]}>Gender *</Text>
              <View style={[styles.pickerContainer, { 
                backgroundColor: theme.card, 
                borderColor: theme.border 
              }]}>
                <Picker
                  selectedValue={formData.gender}
                  onValueChange={(value) => handleChange('gender', value)}
                  style={[styles.picker, { color: theme.text }]}
                  dropdownIconColor={theme.primary}
                >
                  <Picker.Item 
                    label="Select gender" 
                    value="" 
                    color={theme.mutedText}
                  />
                  {genderOptions.map((option) => (
                    <Picker.Item 
                      key={option} 
                      label={option} 
                      value={option} 
                      color={theme.text}
                    />
                  ))}
                </Picker>
              </View>
            </View>
          </View>

          {/* District and Block */}
          <View style={styles.row}>
            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={[styles.label, { color: theme.text }]}>District *</Text>
              <View style={[styles.pickerContainer, { 
                backgroundColor: theme.card, 
                borderColor: theme.border 
              }]}>
                <Picker
                  selectedValue={formData.district}
                  onValueChange={(value) => handleChange('district', value)}
                  style={[styles.picker, { color: theme.text }]}
                  dropdownIconColor={theme.primary}
                >
                  <Picker.Item 
                    label="Select district" 
                    value="" 
                    color={theme.mutedText}
                  />
                  {odishaDistricts.map((district) => (
                    <Picker.Item 
                      key={district} 
                      label={district} 
                      value={district} 
                      color={theme.text}
                    />
                  ))}
                </Picker>
              </View>
            </View>
            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={[styles.label, { color: theme.text }]}>Block *</Text>
              <View style={[styles.pickerContainer, { 
                backgroundColor: theme.card, 
                borderColor: theme.border 
              }]}>
                <Picker
                  selectedValue={formData.block}
                  onValueChange={(value) => handleChange('block', value)}
                  style={[styles.picker, { color: theme.text }]}
                  dropdownIconColor={theme.primary}
                  enabled={!!formData.district}
                >
                  <Picker.Item 
                    label={formData.district ? "Select block" : "Select district first"} 
                    value="" 
                    color={theme.mutedText}
                  />
                  {availableBlocks.map((block) => (
                    <Picker.Item 
                      key={block} 
                      label={block} 
                      value={block} 
                      color={theme.text}
                    />
                  ))}
                </Picker>
              </View>
            </View>
          </View>

          {/* Address */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.text }]}>Address *</Text>
            <TextInput
              style={[styles.input, styles.textArea, { 
                backgroundColor: theme.card, 
                color: theme.text,
                borderColor: theme.border 
              }]}
              placeholder="Enter your full address"
              placeholderTextColor={theme.mutedText}
              value={formData.address}
              onChangeText={(text) => handleChange('address', text)}
              multiline
              numberOfLines={3}
            />
          </View>

          {/* Department */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.text }]}>Department Preference *</Text>
            <View style={[styles.pickerContainer, { 
              backgroundColor: theme.card, 
              borderColor: theme.border 
            }]}>
              <Picker
                selectedValue={formData.department}
                onValueChange={(value) => handleChange('department', value)}
                style={[styles.picker, { color: theme.text }]}
                dropdownIconColor={theme.primary}
              >
                <Picker.Item 
                  label="Select department" 
                  value="" 
                  color={theme.mutedText}
                />
                {odishaDepartments.map((dept) => (
                  <Picker.Item 
                    key={dept} 
                    label={dept} 
                    value={dept} 
                    color={theme.text}
                  />
                ))}
              </Picker>
            </View>
          </View>

          {/* Experience */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.text }]}>Previous Volunteering Experience *</Text>
            <TextInput
              style={[styles.input, styles.textArea, { 
                backgroundColor: theme.card, 
                color: theme.text,
                borderColor: theme.border 
              }]}
              placeholder="Describe your experience or skills"
              placeholderTextColor={theme.mutedText}
              value={formData.experience}
              onChangeText={(text) => handleChange('experience', text)}
              multiline
              numberOfLines={4}
            />
          </View>

          {/* Password */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.text }]}>Password *</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={[styles.input, styles.passwordInput, { 
                  backgroundColor: theme.card, 
                  color: theme.text,
                  borderColor: theme.border 
                }]}
                placeholder="Minimum 6 characters"
                placeholderTextColor={theme.mutedText}
                value={formData.password}
                onChangeText={(text) => handleChange('password', text)}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                onFocus={() => {
                  // Scroll to make password field visible
                  setTimeout(() => {
                    scrollViewRef.current?.scrollToEnd({ animated: true });
                  }, 100);
                }}
              />
              <TouchableOpacity 
                style={styles.eyeButton}
                onPress={() => setShowPassword(!showPassword)}
              >
                <Ionicons 
                  name={showPassword ? "eye-off" : "eye"} 
                  size={moderateScale(20)} 
                  color={theme.mutedText} 
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Confirm Password */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.text }]}>Confirm Password *</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={[styles.input, styles.passwordInput, { 
                  backgroundColor: theme.card, 
                  color: theme.text,
                  borderColor: theme.border 
                }]}
                placeholder="Re-enter password"
                placeholderTextColor={theme.mutedText}
                value={formData.confirmPassword}
                onChangeText={(text) => handleChange('confirmPassword', text)}
                secureTextEntry={!showConfirmPassword}
                autoCapitalize="none"
                onFocus={() => {
                  // Scroll to make confirm password field visible
                  setTimeout(() => {
                    scrollViewRef.current?.scrollToEnd({ animated: true });
                  }, 100);
                }}
              />
              <TouchableOpacity 
                style={styles.eyeButton}
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                <Ionicons 
                  name={showConfirmPassword ? "eye-off" : "eye"} 
                  size={moderateScale(20)} 
                  color={theme.mutedText} 
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={[
              styles.submitButton, 
              loading && styles.submitButtonDisabled,
              { backgroundColor: theme.primary }
            ]}
            onPress={handleSubmit}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitButtonText}>Submit Registration</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const createStyles = (theme: any, screenWidth: number) => StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: verticalScale(Platform.OS === 'ios' ? 50 : 40),
    paddingBottom: verticalScale(15),
    paddingHorizontal: horizontalScale(20),
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  backButton: {
    padding: moderateScale(4),
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: moderateScale(24),
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: verticalScale(4),
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: moderateScale(14),
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
  },
  headerRightPlaceholder: {
    width: moderateScale(32),
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: verticalScale(40),
  },
  form: {
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(20),
  },
  photoSection: {
    alignItems: 'center',
    marginBottom: verticalScale(24),
  },
  photoButton: {
    width: moderateScale(120),
    height: moderateScale(120),
    borderRadius: moderateScale(60),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.card,
    borderWidth: 2,
    borderStyle: 'dashed',
    overflow: 'hidden',
  },
  photoPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoPlaceholderSubtext: {
    fontSize: moderateScale(12),
    marginTop: verticalScale(8),
    fontWeight: '500',
  },
  inputGroup: {
    marginBottom: verticalScale(16),
  },
  label: {
    fontSize: moderateScale(14),
    fontWeight: '600',
    marginBottom: verticalScale(6),
  },
  input: {
    borderWidth: 1,
    borderRadius: moderateScale(8),
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(Platform.OS === 'ios' ? 14 : 12),
    fontSize: moderateScale(16),
  },
  textArea: {
    minHeight: verticalScale(80),
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: screenWidth < 768 ? 'column' : 'row',
    justifyContent: 'space-between',
  },
  halfWidth: {
    width: screenWidth < 768 ? '100%' : '48%',
    marginBottom: screenWidth < 768 ? verticalScale(16) : 0,
  },
  pickerContainer: {
    borderWidth: 1,
    borderRadius: moderateScale(8),
    overflow: 'hidden',
  },
  picker: {
    height: verticalScale(50),
  },
  passwordContainer: {
    position: 'relative',
  },
  passwordInput: {
    paddingRight: horizontalScale(45),
  },
  eyeButton: {
    position: 'absolute',
    right: horizontalScale(12),
    top: verticalScale(Platform.OS === 'ios' ? 14 : 12),
    padding: moderateScale(4),
  },
  submitButton: {
    padding: moderateScale(16),
    borderRadius: moderateScale(8),
    alignItems: 'center',
    marginTop: verticalScale(20),
    marginBottom: verticalScale(40),
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: moderateScale(18),
    fontWeight: 'bold',
  },
});

export default Register;