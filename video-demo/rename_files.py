import os

# Find files with problematic names
for f in os.listdir('.'):
    if f.endswith('.png') and f not in ['main.png', 'example1.png', 'history.png', 'trend.png']:
        # Get the number from the filename
        if '2' in f:
            new_name = 'example2.png'
        elif '3' in f:
            new_name = 'example3.png'
        elif '4' in f:
            new_name = 'example4.png'
        else:
            continue

        if os.path.exists(new_name):
            os.remove(new_name)
        os.rename(f, new_name)
        print(f"Renamed: {f} -> {new_name}")

print("\nAll PNG files:", [f for f in os.listdir('.') if f.endswith('.png')])