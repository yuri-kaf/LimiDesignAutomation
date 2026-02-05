
export interface MenuItem {
  id: number;
  text: string;
}

export interface DesignState {
  items: MenuItem[];
  backgroundUrl: string | null;
  numberIconUrls: string[];
}
