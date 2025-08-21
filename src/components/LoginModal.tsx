import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase, type Profile, type User } from '../lib/supabase';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, username: string, password: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Conversion Profile → User
  const profileToUser = (profile: Profile): User => ({
    id: profile.id,
    email: profile.email,
    username: profile.username,
    createdAt: profile.created_at,
    avatar: profile.avatar_url || undefined
  });

  // Vérifier la session initiale
  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session }, error }) => {
      if (error) {
        console.error('Erreur lors de la récupération de la session:', error.message);
      }
      if (session?.user) {
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();

        if (profileError) {
          console.error('Erreur lors de la récupération du profil:', profileError.message);
        } else if (profile) {
          setUser(profileToUser(profile));
        }
      }
      setIsLoading(false);
    });

    // Écouter les changements d'état d'authentification
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();

        if (error) {
          console.error('Erreur lors de la récupération du profil après connexion:', error.message);
        } else if (profile) {
          setUser(profileToUser(profile));
        }
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Connexion
  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });

      if (error) {
        console.error('Erreur de connexion:', error.message);
        return false;
      }

      return !!data.user;
    } catch (err) {
      console.error('Erreur inattendue lors de la connexion:', err);
      return false;
    }
  };

  // Inscription
  const register = async (email: string, username: string, password: string): Promise<{ success: boolean; message?: string }> => {
    try {
      // Vérifier si l'email existe déjà
      const { data: existingEmail } = await supabase
        .from('profiles')
        .select('email')
        .eq('email', email)
        .maybeSingle();

      if (existingEmail) {
        console.warn('Email déjà utilisé:', email);
        return { success: false, message: 'Cet email est déjà utilisé.' };
      }

      // Vérifier si le nom d'utilisateur existe déjà
      const { data: existingUsername } = await supabase
        .from('profiles')
        .select('username')
        .eq('username', username)
        .maybeSingle();

      if (existingUsername) {
        console.warn('Nom d’utilisateur déjà pris:', username);
        return { success: false, message: "Ce nom d'utilisateur est déjà pris." };
      }

      // Créer le compte
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { username }
        }
      });

      if (error) {
        console.error("Erreur d'inscription:", error.message);
        return { success: false, message: error.message };
      }

      if (!data.user) {
        console.error('Utilisateur non créé: data.user est null');
        return { success: false, message: 'Erreur lors de la création du compte. Veuillez réessayer.' };
      }

      // Insérer le profil dans la table profiles
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: data.user.id,
          email,
          username,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          avatar_url: null
        });

      if (profileError) {
        console.error('Erreur lors de la création du profil:', profileError.message);
        return { success: false, message: 'Erreur lors de la création du profil.' };
      }

      // Récupérer le profil pour mettre à jour l'état
      const { data: profile, error: fetchProfileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single();

      if (fetchProfileError) {
        console.error('Erreur lors de la récupération du profil après inscription:', fetchProfileError.message);
        return { success: false, message: 'Erreur lors de la récupération du profil.' };
      }

      setUser(profileToUser(profile));
      return { success: true, message: 'Inscription réussie !' };
    } catch (err) {
      console.error("Erreur inattendue lors de l'inscription:", err);
      return { success: false, message: 'Une erreur inattendue est survenue.' };
    }
  };

  // Déconnexion
  const logout = async () => {
    try {
      await supabase.auth.signOut();
      setUser(null);
    } catch (err) {
      console.error('Erreur lors de la déconnexion:', err);
    }
  };

  // Mise à jour du profil
  const updateProfile = async (data: Partial<User>): Promise<boolean> => {
    if (!user) return false;

    setIsLoading(true);
    try {
      const updateData: Partial<Profile> = {};
      if (data.username) updateData.username = data.username;
      if (data.email) updateData.email = data.email;
      if (data.avatar !== undefined) updateData.avatar_url = data.avatar;

      const { data: updatedProfile, error } = await supabase
        .from('profiles')
        .update({ ...updateData, updated_at: new Date().toISOString() })
        .eq('id', user.id)
        .select()
        .single();

      if (error) {
        console.error('Erreur lors de la mise à jour du profil:', error.message);
        return false;
      }

      if (updatedProfile) {
        setUser(profileToUser(updatedProfile));
        return true;
      }

      return false;
    } catch (err) {
      console.error('Erreur inattendue lors de la mise à jour du profil:', err);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const value: AuthContextType = {
    user,
    isLoading,
    login,
    register,
    logout,
    updateProfile
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};