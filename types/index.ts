// Data Types
export type Task = {
    id: string;
    text: string;
    done: boolean;
    priority?: "low" | "medium" | "high";
  };

export type Pokemon = {
  id: number;
  name: string;
  sprites: {
    front_default: string;
    other: {
      'official-artwork': {
        front_default: string;
      };
    };
  };
  types: Array<{
    type: {
      name: string;
    };
  }>;
};
  
  export type Note = {
    id: string;
    title: string;
    content: string; // plain text or markdown
    tags?: string[];
    tasks?: Task[];
    pokemon?: Pokemon; // Random Pokemon gift
    createdAt: string; // ISO
    updatedAt?: string;
  };
  