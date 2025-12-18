import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

const Stack = createNativeStackNavigator();

const STORAGE = {
  USER_RECIPES: "FOODIE_USER_RECIPES_V1",
  FAVORITES: "FOODIE_FAVORITES_V1",
};

const SEED_CATEGORIES = [
  "Breakfast",
  "Lunch",
  "Dinner",
  "Snacks",
  "Dessert",
  "Drinks",
  "Salads",
  "Soups",
  "Seafood",
  "Vegetarian",
];

const makeId = () => `${Date.now()}_${Math.floor(Math.random() * 1e9)}`;

const SEED_RECIPES = [
  {
    id: "seed_1",
    name: "Greek Yogurt Berry Bowl",
    category: "Breakfast",
    imageUri:
      "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=1200&q=80",
    ingredients: [
      "1 cup Greek yogurt",
      "1/2 cup mixed berries",
      "1 tbsp honey",
      "2 tbsp granola",
    ],
    instructions: [
      "Add yogurt to a bowl.",
      "Top with berries and granola.",
      "Drizzle honey and serve.",
    ],
    prepTime: "5 min",
    servings: "1",
    calories: "320",
    difficulty: "Easy",
    isUser: false,
  },
  {
    id: "seed_2",
    name: "Avocado Toast",
    category: "Breakfast",
    imageUri:
      "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=1200&q=80",
    ingredients: ["2 slices bread", "1 ripe avocado", "Salt", "Pepper", "Lemon"],
    instructions: [
      "Toast the bread.",
      "Mash avocado with salt, pepper, and lemon.",
      "Spread on toast and serve.",
    ],
    prepTime: "10 min",
    servings: "1",
    calories: "380",
    difficulty: "Easy",
    isUser: false,
  },
  {
    id: "seed_3",
    name: "Chicken Caesar Wrap",
    category: "Lunch",
    imageUri:
      "https://images.unsplash.com/photo-1550317138-10000687a72b?auto=format&fit=crop&w=1200&q=80",
    ingredients: ["Tortilla", "Cooked chicken", "Romaine", "Parmesan", "Caesar dressing"],
    instructions: [
      "Warm tortilla slightly.",
      "Mix chicken with romaine and dressing.",
      "Add parmesan, wrap tightly, slice, serve.",
    ],
    prepTime: "12 min",
    servings: "1",
    calories: "520",
    difficulty: "Easy",
    isUser: false,
  },
  {
    id: "seed_4",
    name: "Tomato Basil Soup",
    category: "Soups",
    imageUri:
      "https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=1200&q=80",
    ingredients: ["Tomatoes", "Onion", "Garlic", "Basil", "Stock", "Cream (optional)"],
    instructions: [
      "Sauté onion and garlic.",
      "Add tomatoes and stock, simmer 15 min.",
      "Blend, add basil, season, serve.",
    ],
    prepTime: "25 min",
    servings: "3",
    calories: "210",
    difficulty: "Medium",
    isUser: false,
  },
  {
    id: "seed_5",
    name: "Lemon Garlic Salmon",
    category: "Seafood",
    imageUri:
      "https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=1200&q=80",
    ingredients: ["Salmon fillets", "Lemon", "Garlic", "Olive oil", "Salt", "Pepper"],
    instructions: [
      "Preheat oven to 200°C.",
      "Season salmon with oil, garlic, lemon, salt, pepper.",
      "Bake 12–15 minutes and serve.",
    ],
    prepTime: "20 min",
    servings: "2",
    calories: "460",
    difficulty: "Medium",
    isUser: false,
  },
  {
    id: "seed_6",
    name: "Veggie Stir-Fry",
    category: "Vegetarian",
    imageUri:
      "https://images.unsplash.com/photo-1604908554027-7c38bdb81d77?auto=format&fit=crop&w=1200&q=80",
    ingredients: ["Mixed veggies", "Soy sauce", "Ginger", "Garlic", "Sesame oil"],
    instructions: [
      "Heat pan with sesame oil.",
      "Add ginger/garlic, then veggies.",
      "Stir-fry 6–8 min, add soy sauce, serve.",
    ],
    prepTime: "15 min",
    servings: "2",
    calories: "290",
    difficulty: "Easy",
    isUser: false,
  },
  {
    id: "seed_7",
    name: "Iced Coffee",
    category: "Drinks",
    imageUri:
      "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=1200&q=80",
    ingredients: ["Coffee", "Ice", "Milk (optional)", "Sweetener (optional)"],
    instructions: ["Fill a glass with ice.", "Pour coffee.", "Add milk/sweetener if desired."],
    prepTime: "3 min",
    servings: "1",
    calories: "80",
    difficulty: "Easy",
    isUser: false,
  },
  {
    id: "seed_8",
    name: "Chocolate Mug Cake",
    category: "Dessert",
    imageUri:
      "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1200&q=80",
    ingredients: ["Flour", "Cocoa", "Sugar", "Milk", "Oil", "Baking powder"],
    instructions: [
      "Mix dry ingredients in a mug.",
      "Add milk and oil, stir.",
      "Microwave ~60–90 sec (watch it).",
    ],
    prepTime: "8 min",
    servings: "1",
    calories: "430",
    difficulty: "Easy",
    isUser: false,
  },
  {
    id: "seed_9",
    name: "Garden Salad",
    category: "Salads",
    imageUri:
      "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=1200&q=80",
    ingredients: ["Lettuce", "Cucumber", "Tomato", "Olive oil", "Lemon", "Salt"],
    instructions: ["Chop vegetables.", "Toss with oil, lemon, and salt.", "Serve chilled."],
    prepTime: "10 min",
    servings: "2",
    calories: "170",
    difficulty: "Easy",
    isUser: false,
  },
  {
    id: "seed_10",
    name: "Spicy Popcorn",
    category: "Snacks",
    imageUri:
      "https://images.unsplash.com/photo-1585238342028-66f5d8b6e1df?auto=format&fit=crop&w=1200&q=80",
    ingredients: ["Popcorn", "Butter (optional)", "Paprika", "Chili powder", "Salt"],
    instructions: ["Pop popcorn.", "Season with spices and salt.", "Toss and serve."],
    prepTime: "7 min",
    servings: "3",
    calories: "200",
    difficulty: "Easy",
    isUser: false,
  },
  {
    id: "seed_11",
    name: "Pasta Pomodoro",
    category: "Dinner",
    imageUri:
      "https://images.unsplash.com/photo-1523986371872-9d3ba2e2f642?auto=format&fit=crop&w=1200&q=80",
    ingredients: ["Pasta", "Tomatoes", "Garlic", "Olive oil", "Basil", "Salt"],
    instructions: [
      "Boil pasta.",
      "Cook garlic in oil, add tomatoes and simmer.",
      "Toss pasta with sauce, basil, serve.",
    ],
    prepTime: "25 min",
    servings: "2",
    calories: "560",
    difficulty: "Medium",
    isUser: false,
  },
];

function Pill({ label, active, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.pill, active ? styles.pillActive : styles.pillInactive]}
    >
      <Text style={[styles.pillText, active ? styles.pillTextActive : styles.pillTextInactive]}>
        {label}
      </Text>
    </Pressable>
  );
}

function RecipeCard({ item, isFavorite, onPress, onToggleFavorite, showActions, onEdit, onDelete }) {
  return (
    <Pressable onPress={onPress} style={styles.card}>
      <View style={styles.cardRow}>
        <Image
          source={{
            uri:
              item.imageUri ||
              "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1200&q=80",
          }}
          style={styles.cardImage}
        />
        <View style={styles.cardBody}>
          <Text numberOfLines={1} style={styles.cardTitle}>
            {item.name}
          </Text>
          <Text style={styles.cardSub}>
            {item.category} • {item.prepTime} • {item.difficulty}
          </Text>
          <Text style={styles.cardMeta}>
            Servings: {item.servings} • Calories: {item.calories}
          </Text>

          <View style={styles.cardActionsRow}>
            <Pressable
              onPress={onToggleFavorite}
              hitSlop={8}
              style={({ pressed }) => [styles.iconBtn, pressed && { opacity: 0.7 }]}
            >
              <Text style={styles.iconText}>{isFavorite ? "♥" : "♡"}</Text>
            </Pressable>

            {showActions ? (
              <View style={styles.inlineActions}>
                <Pressable onPress={onEdit} style={styles.smallBtn}>
                  <Text style={styles.smallBtnText}>Edit</Text>
                </Pressable>
                <Pressable onPress={onDelete} style={[styles.smallBtn, styles.dangerBtn]}>
                  <Text style={[styles.smallBtnText, styles.dangerText]}>Delete</Text>
                </Pressable>
              </View>
            ) : null}
          </View>
        </View>
      </View>
    </Pressable>
  );
}

function HomeScreen({ navigation }) {
  const [selected, setSelected] = useState(SEED_CATEGORIES[0]);
  const [userRecipes, setUserRecipes] = useState([]);
  const [favorites, setFavorites] = useState(new Set());

  const allCategories = useMemo(() => {
    return [...SEED_CATEGORIES, "Favorites", "My Food"];
  }, []);

  const allRecipes = useMemo(() => [...SEED_RECIPES, ...userRecipes], [userRecipes]);

  const favoriteList = useMemo(() => {
    return allRecipes.filter((r) => favorites.has(r.id));
  }, [allRecipes, favorites]);

  const visibleList = useMemo(() => {
    if (selected === "Favorites") return favoriteList;
    if (selected === "My Food") return userRecipes;
    return allRecipes.filter((r) => r.category === selected && !r.isUser);
  }, [selected, allRecipes, favoriteList, userRecipes]);

  const load = async () => {
    try {
      const [u, f] = await Promise.all([
        AsyncStorage.getItem(STORAGE.USER_RECIPES),
        AsyncStorage.getItem(STORAGE.FAVORITES),
      ]);
      setUserRecipes(u ? JSON.parse(u) : []);
      setFavorites(new Set(f ? JSON.parse(f) : []));
    } catch (e) {
      console.log(e);
    }
  };

  useEffect(() => {
    const unsub = navigation.addListener("focus", load);
    return unsub;
  }, [navigation]);

  const persistUserRecipes = async (next) => {
    setUserRecipes(next);
    await AsyncStorage.setItem(STORAGE.USER_RECIPES, JSON.stringify(next));
  };

  const persistFavorites = async (nextSet) => {
    setFavorites(nextSet);
    await AsyncStorage.setItem(STORAGE.FAVORITES, JSON.stringify(Array.from(nextSet)));
  };

  const toggleFavorite = async (recipeId) => {
    const next = new Set(favorites);
    if (next.has(recipeId)) next.delete(recipeId);
    else next.add(recipeId);
    await persistFavorites(next);
  };

  const deleteUserRecipe = (recipeId) => {
    Alert.alert("Delete recipe?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          const next = userRecipes.filter((r) => r.id !== recipeId);
          await persistUserRecipes(next);

          const nextFav = new Set(favorites);
          if (nextFav.has(recipeId)) {
            nextFav.delete(recipeId);
            await persistFavorites(nextFav);
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.h1}>Foodie</Text>
        <Text style={styles.h2}>Browse recipes, favorite, and manage your own.</Text>
      </View>

      <View style={styles.categoriesWrap}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catRow}>
          {allCategories.map((c) => (
            <Pill key={c} label={c} active={selected === c} onPress={() => setSelected(c)} />
          ))}
        </ScrollView>
      </View>

      {selected === "My Food" ? (
        <View style={styles.myFoodBar}>
          <Pressable
            onPress={() => navigation.navigate("AddRecipe")}
            style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.85 }]}
          >
            <Text style={styles.primaryBtnText}>Add New Recipe</Text>
          </Pressable>
        </View>
      ) : null}

      <FlatList
        data={visibleList}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 28 }}
        ListEmptyComponent={
          <View style={{ paddingTop: 24 }}>
            <Text style={styles.emptyText}>
              {selected === "Favorites"
                ? "No favorites yet. Open a recipe and tap the heart."
                : selected === "My Food"
                  ? "No recipes yet. Tap “Add New Recipe”."
                  : "No recipes in this category."}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <RecipeCard
            item={item}
            isFavorite={favorites.has(item.id)}
            onPress={() => navigation.navigate("RecipeDetail", { recipeId: item.id })}
            onToggleFavorite={() => toggleFavorite(item.id)}
            showActions={selected === "My Food"}
            onEdit={() => navigation.navigate("EditRecipe", { recipeId: item.id })}
            onDelete={() => deleteUserRecipe(item.id)}
          />
        )}
      />
    </SafeAreaView>
  );
}

function RecipeDetailScreen({ route, navigation }) {
  const { recipeId } = route.params;

  const [userRecipes, setUserRecipes] = useState([]);
  const [favorites, setFavorites] = useState(new Set());
  const [recipe, setRecipe] = useState(null);

  const load = async () => {
    const [u, f] = await Promise.all([
      AsyncStorage.getItem(STORAGE.USER_RECIPES),
      AsyncStorage.getItem(STORAGE.FAVORITES),
    ]);
    const users = u ? JSON.parse(u) : [];
    const fav = new Set(f ? JSON.parse(f) : []);
    setUserRecipes(users);
    setFavorites(fav);

    const all = [...SEED_RECIPES, ...users];
    const found = all.find((r) => r.id === recipeId);
    setRecipe(found || null);
  };

  useEffect(() => {
    load();
  }, [recipeId]);

  const toggleFavorite = async () => {
    const next = new Set(favorites);
    if (next.has(recipeId)) next.delete(recipeId);
    else next.add(recipeId);
    setFavorites(next);
    await AsyncStorage.setItem(STORAGE.FAVORITES, JSON.stringify(Array.from(next)));
  };

  if (!recipe) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={{ padding: 16 }}>
          <Text style={styles.h1}>Recipe not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={{ paddingBottom: 28 }}>
        <View style={styles.detailTop}>
          <Image
            source={{
              uri:
                recipe.imageUri ||
                "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1200&q=80",
            }}
            style={styles.detailImage}
          />
          <Pressable onPress={toggleFavorite} style={styles.detailHeart} hitSlop={10}>
            <Text style={styles.detailHeartText}>{favorites.has(recipeId) ? "♥" : "♡"}</Text>
          </Pressable>
        </View>

        <View style={{ paddingHorizontal: 16, paddingTop: 14 }}>
          <Text style={styles.detailTitle}>{recipe.name}</Text>
          <Text style={styles.detailSub}>{recipe.category}</Text>

          <View style={styles.metaRow}>
            <View style={styles.metaPill}>
              <Text style={styles.metaLabel}>Prep</Text>
              <Text style={styles.metaValue}>{recipe.prepTime}</Text>
            </View>
            <View style={styles.metaPill}>
              <Text style={styles.metaLabel}>Servings</Text>
              <Text style={styles.metaValue}>{recipe.servings}</Text>
            </View>
            <View style={styles.metaPill}>
              <Text style={styles.metaLabel}>Calories</Text>
              <Text style={styles.metaValue}>{recipe.calories}</Text>
            </View>
            <View style={styles.metaPill}>
              <Text style={styles.metaLabel}>Difficulty</Text>
              <Text style={styles.metaValue}>{recipe.difficulty}</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Ingredients</Text>
          {recipe.ingredients.map((x, idx) => (
            <Text key={`${idx}_${x}`} style={styles.bullet}>
              • {x}
            </Text>
          ))}

          <Text style={styles.sectionTitle}>Instructions</Text>
          {recipe.instructions.map((x, idx) => (
            <Text key={`${idx}_${x}`} style={styles.step}>
              {idx + 1}. {x}
            </Text>
          ))}

          {recipe.isUser ? (
            <View style={{ marginTop: 16, gap: 10 }}>
              <Pressable
                onPress={() => navigation.navigate("EditRecipe", { recipeId: recipe.id })}
                style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.85 }]}
              >
                <Text style={styles.primaryBtnText}>Edit</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  Alert.alert("Delete recipe?", "This cannot be undone.", [
                    { text: "Cancel", style: "cancel" },
                    {
                      text: "Delete",
                      style: "destructive",
                      onPress: async () => {
                        const next = userRecipes.filter((r) => r.id !== recipe.id);
                        await AsyncStorage.setItem(STORAGE.USER_RECIPES, JSON.stringify(next));

                        const nextFav = new Set(favorites);
                        if (nextFav.has(recipe.id)) {
                          nextFav.delete(recipe.id);
                          await AsyncStorage.setItem(
                            STORAGE.FAVORITES,
                            JSON.stringify(Array.from(nextFav))
                          );
                        }
                        navigation.goBack();
                      },
                    },
                  ]);
                }}
                style={({ pressed }) => [styles.dangerBigBtn, pressed && { opacity: 0.85 }]}
              >
                <Text style={styles.dangerBigText}>Delete</Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function AddEditRecipeScreen({ navigation, route }) {
  const editRecipeId = route.params?.recipeId || null;
  const isEdit = Boolean(editRecipeId);

  const [name, setName] = useState("");
  const [imageUri, setImageUri] = useState("");
  const [ingredientsRaw, setIngredientsRaw] = useState("");
  const [instructionsRaw, setInstructionsRaw] = useState("");

  const [prepTime, setPrepTime] = useState("10 min");
  const [servings, setServings] = useState("1");
  const [calories, setCalories] = useState("300");
  const [difficulty, setDifficulty] = useState("Easy");

  const loadedRef = useRef(false);

  useEffect(() => {
    navigation.setOptions({ title: isEdit ? "Edit Recipe" : "Add Recipe" });
  }, [navigation, isEdit]);

  useEffect(() => {
    const loadForEdit = async () => {
      if (!isEdit || loadedRef.current) return;
      const u = await AsyncStorage.getItem(STORAGE.USER_RECIPES);
      const users = u ? JSON.parse(u) : [];
      const r = users.find((x) => x.id === editRecipeId);
      if (!r) return;

      loadedRef.current = true;
      setName(r.name || "");
      setImageUri(r.imageUri || "");
      setIngredientsRaw((r.ingredients || []).join("\n"));
      setInstructionsRaw((r.instructions || []).join("\n"));
      setPrepTime(r.prepTime || "10 min");
      setServings(r.servings || "1");
      setCalories(r.calories || "300");
      setDifficulty(r.difficulty || "Easy");
    };
    loadForEdit();
  }, [isEdit, editRecipeId]);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission required", "Media library permission is needed to upload an image.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
      allowsEditing: true,
      aspect: [4, 3],
    });
    if (!result.canceled && result.assets?.[0]?.uri) {
      setImageUri(result.assets[0].uri);
    }
  };

  const parseLines = (raw) =>
    raw
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

  const save = async () => {
    if (!name.trim()) return Alert.alert("Missing field", "Recipe name is required.");
    const ingredients = parseLines(ingredientsRaw);
    const instructions = parseLines(instructionsRaw);
    if (ingredients.length === 0) return Alert.alert("Missing field", "Ingredients list is required.");
    if (instructions.length === 0)
      return Alert.alert("Missing field", "Step-by-step instructions are required.");

    const u = await AsyncStorage.getItem(STORAGE.USER_RECIPES);
    const users = u ? JSON.parse(u) : [];

    if (isEdit) {
      const idx = users.findIndex((x) => x.id === editRecipeId);
      if (idx < 0) return Alert.alert("Not found", "Recipe to edit was not found.");
      const updated = {
        ...users[idx],
        name: name.trim(),
        imageUri,
        ingredients,
        instructions,
        prepTime: prepTime.trim() || "10 min",
        servings: servings.trim() || "1",
        calories: calories.trim() || "300",
        difficulty: difficulty.trim() || "Easy",
      };
      const next = [...users];
      next[idx] = updated;
      await AsyncStorage.setItem(STORAGE.USER_RECIPES, JSON.stringify(next));
      navigation.goBack();
      return;
    }

    const newRecipe = {
      id: makeId(),
      name: name.trim(),
      category: "My Food",
      imageUri,
      ingredients,
      instructions,
      prepTime: prepTime.trim() || "10 min",
      servings: servings.trim() || "1",
      calories: calories.trim() || "300",
      difficulty: difficulty.trim() || "Easy",
      isUser: true,
    };

    const next = [newRecipe, ...users];
    await AsyncStorage.setItem(STORAGE.USER_RECIPES, JSON.stringify(next));
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 28 }}>
        <Text style={styles.formLabel}>Recipe name</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="e.g., Spicy Chicken Rice"
          style={styles.input}
        />

        <Text style={styles.formLabel}>Image upload</Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <Pressable onPress={pickImage} style={styles.secondaryBtn}>
            <Text style={styles.secondaryBtnText}>{imageUri ? "Change Image" : "Upload Image"}</Text>
          </Pressable>
          <Text numberOfLines={1} style={{ flex: 1, color: "#9aa0a6" }}>
            {imageUri ? "Selected" : "None"}
          </Text>
        </View>
        {imageUri ? <Image source={{ uri: imageUri }} style={styles.preview} /> : null}

        <View style={styles.grid2}>
          <View style={styles.gridItem}>
            <Text style={styles.formLabel}>Preparation time</Text>
            <TextInput value={prepTime} onChangeText={setPrepTime} style={styles.input} />
          </View>
          <View style={styles.gridItem}>
            <Text style={styles.formLabel}>Servings</Text>
            <TextInput value={servings} onChangeText={setServings} style={styles.input} keyboardType="numeric" />
          </View>
          <View style={styles.gridItem}>
            <Text style={styles.formLabel}>Calories</Text>
            <TextInput value={calories} onChangeText={setCalories} style={styles.input} keyboardType="numeric" />
          </View>
          <View style={styles.gridItem}>
            <Text style={styles.formLabel}>Difficulty level</Text>
            <TextInput value={difficulty} onChangeText={setDifficulty} style={styles.input} placeholder="Easy/Medium/Hard" />
          </View>
        </View>

        <Text style={styles.formLabel}>Ingredients list (one per line)</Text>
        <TextInput
          value={ingredientsRaw}
          onChangeText={setIngredientsRaw}
          placeholder={"Chicken\nRice\nSalt\nSpices"}
          style={[styles.input, styles.multiline]}
          multiline
        />

        <Text style={styles.formLabel}>Step-by-step instructions (one step per line)</Text>
        <TextInput
          value={instructionsRaw}
          onChangeText={setInstructionsRaw}
          placeholder={"Marinate chicken\nCook rice\nCombine and serve"}
          style={[styles.input, styles.multiline]}
          multiline
        />

        <Pressable onPress={save} style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.85 }]}>
          <Text style={styles.primaryBtnText}>{isEdit ? "Save Changes" : "Save Recipe"}</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: "#0f1115" },
          headerTintColor: "#fff",
          contentStyle: { backgroundColor: "#0b0d10" },
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: "Foodie" }} />
        <Stack.Screen name="RecipeDetail" component={RecipeDetailScreen} options={{ title: "Recipe" }} />
        <Stack.Screen name="AddRecipe" component={AddEditRecipeScreen} options={{ title: "Add Recipe" }} />
        <Stack.Screen name="EditRecipe" component={AddEditRecipeScreen} options={{ title: "Edit Recipe" }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0b0d10" },
  header: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 10 },
  h1: { color: "#fff", fontSize: 26, fontWeight: "800" },
  h2: { color: "#aab0b6", marginTop: 4 },

  categoriesWrap: { paddingVertical: 8 },
  catRow: { paddingHorizontal: 16, gap: 10 },

  pill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1 },
  pillActive: { backgroundColor: "#ffffff", borderColor: "#ffffff" },
  pillInactive: { backgroundColor: "transparent", borderColor: "#2a2f36" },
  pillText: { fontWeight: "700" },
  pillTextActive: { color: "#0b0d10" },
  pillTextInactive: { color: "#dfe3e7" },

  myFoodBar: { paddingHorizontal: 16, paddingBottom: 6, paddingTop: 6 },

  card: {
    backgroundColor: "#0f1115",
    borderColor: "#20242b",
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
  },
  cardRow: { flexDirection: "row", gap: 12 },
  cardImage: { width: 92, height: 92, borderRadius: 12, backgroundColor: "#111" },
  cardBody: { flex: 1 },
  cardTitle: { color: "#fff", fontSize: 16, fontWeight: "800" },
  cardSub: { color: "#aab0b6", marginTop: 3 },
  cardMeta: { color: "#8f98a1", marginTop: 6, fontSize: 12 },

  cardActionsRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 8 },
  iconBtn: { paddingHorizontal: 8, paddingVertical: 6, borderRadius: 10, borderWidth: 1, borderColor: "#2a2f36" },
  iconText: { color: "#fff", fontSize: 16, fontWeight: "800" },

  inlineActions: { flexDirection: "row", gap: 10 },
  smallBtn: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: "#2a2f36" },
  smallBtnText: { color: "#fff", fontWeight: "700" },
  dangerBtn: { borderColor: "#3a2323" },
  dangerText: { color: "#ffb4b4" },

  emptyText: { color: "#aab0b6" },

  detailTop: { position: "relative" },
  detailImage: { width: "100%", height: 260, backgroundColor: "#111" },
  detailHeart: {
    position: "absolute",
    right: 14,
    top: 14,
    backgroundColor: "rgba(0,0,0,0.35)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  detailHeartText: { color: "#fff", fontSize: 18, fontWeight: "900" },

  detailTitle: { color: "#fff", fontSize: 24, fontWeight: "900" },
  detailSub: { color: "#aab0b6", marginTop: 4 },

  metaRow: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 12 },
  metaPill: {
    borderWidth: 1,
    borderColor: "#20242b",
    backgroundColor: "#0f1115",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    minWidth: 120,
  },
  metaLabel: { color: "#aab0b6", fontSize: 12, fontWeight: "700" },
  metaValue: { color: "#fff", marginTop: 4, fontWeight: "900" },

  sectionTitle: { color: "#fff", fontSize: 18, fontWeight: "900", marginTop: 16, marginBottom: 8 },
  bullet: { color: "#dfe3e7", marginBottom: 6, lineHeight: 20 },
  step: { color: "#dfe3e7", marginBottom: 10, lineHeight: 20 },

  formLabel: { color: "#dfe3e7", fontWeight: "800", marginTop: 12, marginBottom: 8 },
  input: {
    backgroundColor: "#0f1115",
    borderColor: "#20242b",
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 12,
    color: "#fff",
  },
  multiline: { minHeight: 120, textAlignVertical: "top" },

  preview: { width: "100%", height: 180, borderRadius: 16, marginTop: 12, backgroundColor: "#111" },

  primaryBtn: {
    marginTop: 16,
    backgroundColor: "#ffffff",
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: "center",
  },
  primaryBtnText: { color: "#0b0d10", fontWeight: "900", fontSize: 16 },

  secondaryBtn: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#2a2f36",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  secondaryBtnText: { color: "#fff", fontWeight: "800" },

  dangerBigBtn: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#3a2323",
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: "center",
  },
  dangerBigText: { color: "#ffb4b4", fontWeight: "900", fontSize: 16 },

  grid2: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 4 },
  gridItem: { flexBasis: "48%", flexGrow: 1 },
});
