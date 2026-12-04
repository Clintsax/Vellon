# Portfolio Images Folder

This folder is for storing screenshots of client websites.

## How to Add Portfolio Images

1. Take a screenshot of the client's website
2. Save it as `project-1.jpg`, `project-2.jpg`, etc.
3. Recommended size: 800x500 pixels; WebP is preferred for performance
4. Supported formats: .jpg, .png, .webp

## Update Portfolio Data

After adding images, update the `portfolioProjects` array in `app.js`:

```javascript
const portfolioProjects = [
    {
        id: 1,
        name: "Client Website Name",
        description: "Brief description of the project.",
        image: "assets/images/portfolio/project-1.jpg",
        link: "https://client-website.com",  // Client's live website URL
        tags: ["React", "Node.js", "MongoDB"]
    },
    // Add more projects...
];
```

## Notes

- Images without files will show a placeholder
- First 9 projects appear in the home page slider
- All projects appear on the Portfolio page
