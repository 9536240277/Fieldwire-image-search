import { Image } from 'expo-image';
import React, { useState } from 'react';
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Modal from 'react-native-modal';

import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import axios from 'axios';

const CLIENT_ID = 'b067d5cb828ec5a';

export default function HomeScreen() {
  const [query, setQuery] = useState<string>('');
  const [images, setImages] = useState<string[]>([]);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isModalVisible, setModalVisible] = useState<boolean>(false);
  const [page, setPage] = useState<number>(0); // pagination
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Fetch images from Imgur API
  const searchImages = async (nextPage = 0) => {
    if (!query) return;
    setIsLoading(true);
    try {
      const response = await axios.get(
        `https://api.imgur.com/3/gallery/search/top/all/${nextPage}?q=${query}`,
        { headers: { Authorization: `Client-ID ${CLIENT_ID}` } }
      );

      const imgs = response.data.data
        .filter((item: any) => item.images)
        .map((item: any) => item.images[0].link);

      if (nextPage === 0) {
        setImages(imgs); // first page replaces
      } else {
        setImages(prev => [...prev, ...imgs]); // append next pages
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const openImage = (img: string) => {
    setSelectedImage(img);
    setModalVisible(true);
  };

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#A1CEDC', dark: '#1D3D47' }}
      headerImage={
        <Image
          source={require('@/assets/images/logo.png')}
          style={styles.reactLogo}
        />
      }
    >

      {/* Search Section with Clear Button */}
      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">Search Images</ThemedText>
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchBar}
            placeholder="Enter keyword..."
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => {
              setPage(0);
              searchImages(0);
            }}
          />
          {query.length > 0 && (
            <TouchableOpacity
              style={styles.clearButton}
              onPress={() => {
                setQuery('');
                setImages([]);
                setPage(0);
              }}
            >
              <ThemedText type="defaultSemiBold" style={{ fontSize: 18 }}>
                ×
              </ThemedText>
            </TouchableOpacity>
          )}
        </View>
      </ThemedView>

      {/* Image Grid with Infinite Scroll */}
      <ScrollView
        contentContainerStyle={{ paddingBottom: 20 }}
        scrollEventThrottle={16}
        onScroll={({ nativeEvent }) => {
          const { layoutMeasurement, contentOffset, contentSize } = nativeEvent;
          if (
            layoutMeasurement.height + contentOffset.y >= contentSize.height - 200 &&
            !isLoading
          ) {
            const nextPage = page + 1;
            setPage(nextPage);
            searchImages(nextPage);
          }
        }}
      >
        <View style={styles.imageGrid}>
          {images.map((img, index) => (
            <TouchableOpacity key={index} onPress={() => openImage(img)}>
              <Image source={{ uri: img }} style={styles.image} />
            </TouchableOpacity>
          ))}
        </View>

        {isLoading && (
          <ThemedText style={{ textAlign: 'center', marginVertical: 10 }}>
            Loading...
          </ThemedText>
        )}
      </ScrollView>

      {/* Fullscreen Modal */}
      <Modal
        isVisible={isModalVisible}
        onBackdropPress={() => setModalVisible(false)}
      >
        <Image
          source={{ uri: selectedImage || '' }}
          style={styles.fullscreenImage}
        />
      </Modal>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepContainer: {
    gap: 8,
    marginBottom: 8,
  },
  reactLogo: {
    height: 250,
    width: 395,
    bottom: 0,
    left: 0,
    position: 'absolute',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  searchBar: {
    flex: 1,
    height: 50,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    backgroundColor: '#fff',
  },
  clearButton: {
    position: 'absolute',
    right: 10,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  image: {
    width: Dimensions.get('window').width / 2 - 15,
    height: 150,
    marginBottom: 10,
    borderRadius: 10,
  },
  fullscreenImage: {
    width: '100%',
    height: '80%',
    borderRadius: 10,
    alignSelf: 'center',
  },
});
